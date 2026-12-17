import createDOMPurify from '/purify.es.mjs';

const results = [];
function check(condition, message) {
    if (!condition) throw new Error(message);
}
function test(name, action) {
    try {
        action();
        results.push({ name, error: null });
    } catch (error) {
        results.push({ name, error: error.message });
    } finally {
        document.body.replaceChildren();
    }
}

test('rewriting an allowed attribute preserves earlier attribute removals', () => {
    const purify = createDOMPurify(window);
    const paragraph = document.createElement('p');
    paragraph.setAttribute('title', ' trimmed ');
    paragraph.setAttribute('onclick', 'void 0');

    purify.sanitize(paragraph, { IN_PLACE: true });

    check(paragraph.getAttribute('title') === 'trimmed', 'Allowed title was not rewritten');
    check(!paragraph.hasAttribute('onclick'), 'Event handler was not removed');
    check(purify.removed.some(entry => entry.attribute?.name === 'onclick'),
        'Rewriting title discarded the earlier attribute removal');
});

for (const sanitizeNamedProps of [false, true]) {
    test(`in-place cleanup reaches removed subtrees with named-property isolation ${sanitizeNamedProps}`, () => {
        const purify = createDOMPurify(window);
        const root = document.createElement('div');
        const removed = document.createElement('section');
        const descendant = document.createElement('span');
        descendant.setAttribute('onclick', 'void 0');
        removed.append(descendant);
        const retained = document.createElement('p');
        retained.setAttribute('title', ' trimmed ');
        retained.setAttribute('id', 'retained');
        root.append(removed, retained);
        document.body.append(root);

        const sanitized = purify.sanitize(root, {
            IN_PLACE: true,
            KEEP_CONTENT: false,
            FORBID_TAGS: ['section'],
            SANITIZE_NAMED_PROPS: sanitizeNamedProps,
        });

        check(sanitized === root, 'Sanitization did not retain the root');
        check(removed.parentNode === null, 'Forbidden subtree was not detached');
        check(retained.getAttribute('title') === 'trimmed', 'Allowed title was not rewritten');
        check(retained.id === (sanitizeNamedProps ? 'user-content-retained' : 'retained'),
            'Named-property isolation changed unexpectedly');
        check(!descendant.hasAttribute('onclick'), 'Detached subtree was not neutralized');
        check(purify.removed.some(entry => entry.element === removed),
            'Rewriting title discarded the removed subtree record');
        check(!purify.removed.some(entry => entry.attribute?.name === 'id'),
            'Recreated ID left a spurious removal record');
    });
}

test('chat string sanitization preserves formatting and removes unsafe content', () => {
    const purify = createDOMPurify(window);
    const sanitized = purify.sanitize(
        '<p onclick="void 0">Hello <strong>world</strong><script>void 0</script></p>',
        { KEEP_CONTENT: false },
    );
    check(sanitized === '<p>Hello <strong>world</strong></p>', 'Chat sanitization changed unexpectedly');
});

const output = document.createElement('pre');
output.id = 'results';
output.textContent = btoa(JSON.stringify(results));
document.body.append(output);
