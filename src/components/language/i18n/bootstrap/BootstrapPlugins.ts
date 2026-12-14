import {
    CachePlugin,
    PlaceholderPlugin,
    HtmlPlugin,
    MarkdownPlugin,
    JsonPlugin,
    ReactPlugin,
    GlossaryPlugin,
} from "../plugins";

export default class BootstrapPlugins {
    static initialize() {
        return [
            new CachePlugin(),
            new PlaceholderPlugin(),
            new HtmlPlugin(),
            new MarkdownPlugin(),
            new JsonPlugin(),
            new ReactPlugin(),
            new GlossaryPlugin(),
        ];
    }
}