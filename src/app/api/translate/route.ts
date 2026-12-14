// ============================================================================
// EDENKINGDOM AI TRANSLATION FRAMEWORK
// Translation API Route (OPENAI ONLY + PRIVATE SUPABASE GLOSSARY)
// ============================================================================

import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { TranslationPipeline } from "@/components/language/i18n/engine/TranslationPipeline";
import { TranslationCache } from "@/components/language/i18n/engine/TranslationCache";
import { GlossaryService } from "@/components/language/i18n/services/GlossaryService";
import { OpenAIProvider } from "@/components/language/i18n/providers/OpenAIProvider";
import { GlossaryRepository } from "@/components/language/i18n/repository/GlossaryRepository";
import { SupabaseStorage } from "@/components/language/i18n/storage/SupabaseStorage";
import type { GlossaryTerm } from "@/components/language/i18n/types/Glossary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 20_000;
const MAX_REQUEST_BYTES = 64 * 1024;

const provider = new OpenAIProvider();
const cache = new TranslationCache();

let pipelinePromise: Promise<TranslationPipeline> | null = null;

function createSupabaseStorage(): SupabaseStorage<GlossaryTerm> {
    const supabaseUrl =
        process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const glossaryTable = process.env.TRANSLATION_GLOSSARY_TABLE;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
        throw new Error("Supabase server configuration is missing.");
    }

    if (!glossaryTable) {
        throw new Error("TRANSLATION_GLOSSARY_TABLE is not configured.");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
    });

    return new SupabaseStorage<GlossaryTerm>(supabase, glossaryTable);
}

async function getTranslationPipeline(): Promise<TranslationPipeline> {
    if (!pipelinePromise) {
        pipelinePromise = (async () => {
            const storage = createSupabaseStorage();
            await storage.initialize();

            const glossaryRepository = new GlossaryRepository(storage);
            const glossary = new GlossaryService(glossaryRepository);
            await glossary.load();

            await provider.initialize();

            return new TranslationPipeline({
                provider,
                glossary,
                cache,
            });
        })().catch((error) => {
            pipelinePromise = null;
            throw error;
        });
    }

    return pipelinePromise;
}

interface TranslationRequestBody {
    text: string;
    source?: string;
    target: string;
    useCache?: boolean;
    useGlossary?: boolean;
}

export async function POST(request: NextRequest) {
    try {
        const contentLength = Number(request.headers.get("content-length") ?? 0);
        if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
            return NextResponse.json(
                { error: "Request payload is too large." },
                { status: 413 }
            );
        }

        let body: TranslationRequestBody;
        try {
            const parsed: unknown = await request.json();
            if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
                throw new Error("Invalid request body.");
            }
            body = parsed as TranslationRequestBody;
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON request." },
                { status: 400 }
            );
        }

        const { text, source, target, useCache = true, useGlossary = true } = body;

        if (typeof text !== "string" || !text.trim()) {
            return NextResponse.json(
                { error: "Translation text is required." },
                { status: 400 }
            );
        }

        if (text.length > MAX_TEXT_LENGTH) {
            return NextResponse.json(
                { error: "Translation text exceeds the allowed limit." },
                { status: 413 }
            );
        }

        if (typeof target !== "string" || !target.trim() || target.length > 64) {
            return NextResponse.json(
                { error: "A valid target language is required." },
                { status: 400 }
            );
        }

        const sourceLanguage =
            typeof source === "string" && source.trim() ? source.trim() : "auto";
        const targetLanguage = target.trim();

        const pipeline = await getTranslationPipeline();

        const result = await pipeline.execute({
            text: text.trim(),
            sourceLanguage,
            targetLanguage,
            useCache,
            useGlossary,
        });

        return NextResponse.json(
            {
                translatedText: result.translatedText,
                sourceLanguage,
                targetLanguage,
                provider: provider.id,
                cached: result.cached,
            },
            {
                status: 200,
                headers: { "Cache-Control": "no-store" },
            }
        );
    } catch (error) {
        console.error("[TranslationAPI] Translation failed:", error);
        return NextResponse.json(
            { error: "Translation service failed." },
            { status: 500 }
        );
    }
}