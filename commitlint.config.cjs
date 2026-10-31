/* global module */

module.exports = {
    extends: ['@commitlint/config-conventional'],
    parserPreset: {
        parserOpts: {
            headerPattern: /^KE-(\d+) (\w+)(?:\(([^)]+)\))?: (.+)$/,
            headerCorrespondence: ['ticket', 'type', 'scope', 'subject'],
        },
    },
    plugins: [
        {
            rules: {
                'ke-header-pattern': (parsed) => [
                    /^(KE-\d+) \w+(?:\([^)]+\))?: .+$/.test(parsed.header),
                    'commit message must start with KE-XX and use the format KE-XX type(scope): description',
                ],
            },
        },
    ],
    rules: {
        'ke-header-pattern': [2, 'always'],
    },
};
