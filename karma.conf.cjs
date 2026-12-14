module.exports = function (config) {
    config.set({
        frameworks: ["jasmine"],
        files: [
            { pattern: "src/**/*.spec.ts", watched: false },
            { pattern: "src/**/*.spec.tsx", watched: false }
        ],
        preprocessors: {
            "src/**/*.spec.ts": ["webpack"],
            "src/**/*.spec.tsx": ["webpack"]
        },
        webpack: {
            mode: "development",
            resolve: {
                extensions: [".tsx", ".ts", ".js"],
                fullySpecified: false
            },
            module: {
                rules: [
                    {
                        test: /\.js$/,
                        resolve: {
                            fullySpecified: false
                        }
                    },
                    {
                        test: /\.tsx?$/,
                        exclude: /node_modules/,
                        use: {
                            loader: "ts-loader",
                            options: {
                                configFile: "tsconfig.karma.json",
                                transpileOnly: true
                            }
                        }
                    }
                ]
            }
        },
        webpackMiddleware: {
            stats: "errors-only"
        },
        reporters: ["progress"],
        browsers: ["jsdom"],
        jsdomLauncher: {
            jsdom: {
                pretendToBeVisual: true
            }
        },
        singleRun: true,
        restartOnFileChange: false
    });
};
