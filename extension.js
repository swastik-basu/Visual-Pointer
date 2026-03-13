const vscode = require('vscode');

/* ---------------- COLORS BY POINTER DEPTH ---------------- */

const depthColors = {
    1: "#4FC3F7",
    2: "#81C784",
    3: "#FFB74D",
    4: "#BA68C8",
    5: "#E57373",
    6: "#FFD54F"
};

const traversalDecoration = vscode.window.createTextEditorDecorationType({
    after: {
        color: "#888888",
        margin: "0 0 0 20px"
    }
});

/* ---------------- DETECT POINTER DECLARATIONS ---------------- */

function detectPointers(text) {

    const pointerMap = {};
    const lines = text.split('\n');

    for (const line of lines) {

        const regex = /(\*+)\s*(\w+)/g;
        let match;

        while ((match = regex.exec(line))) {

            const depth = match[1].length;
            const name = match[2];

            pointerMap[name] = depth;
        }
    }

    return pointerMap;
}


/* ---------------- DETECT POINTER REFERENCES ---------------- */

function detectPointerReferences(text) {

    const pointerMap = {};

    const addressRegex = /(\w+)\s*=\s*&(\w+)/g;
    const assignRegex = /(\w+)\s*=\s*(\w+)/g;

    let match;

    while ((match = addressRegex.exec(text))) {
        const left = match[1];
        const right = match[2];
        pointerMap[left] = right;
    }

    while ((match = assignRegex.exec(text))) {

        const left = match[1];
        const right = match[2];

        if (pointerMap[right]) {
            pointerMap[left] = right;
        }

    }

    return pointerMap;
}


/* ---------------- BUILD POINTER CHAIN ---------------- */

function buildChain(pointerMap, start) {

    let chain = [start];
    let current = start;

    while (pointerMap[current]) {

        current = pointerMap[current];
        chain.push(current);

        if (chain.length > 10) break;
    }

    return chain.join(" → ");
}


function detectLinkedTraversals(text) {

    const traversals = [];

    const regex = /(\w+)\s*=\s*(\w+)(->\w+)+/g;

    let match;

    while ((match = regex.exec(text))) {

        const left = match[1];
        const base = match[2];
        const chain = match[3];

        const parts = chain.split("->").filter(Boolean);

        let current = base;

        const result = [left, base];

        for (const p of parts) {

            current = current + "->" + p;
            result.push(current);
        }

        traversals.push(result);
    }

    return traversals;
}

function getTraversalChain(traversals, variable) {

    for (const t of traversals) {

        if (t[0] === variable) {

            return t.join(" → ");
        }
    }

    return null;
}

function findTraversalLines(editor) {

    const text = editor.document.getText();
    const lines = text.split('\n');

    const decorations = [];

    const regex = /(\w+)\s*=\s*(\w+)(->\w+)+/;

    for (let i = 0; i < lines.length; i++) {

        const line = lines[i];
        const match = line.match(regex);

        if (match) {

            const variable = match[1];
            const base = match[2];
            const chain = match[3];

            const parts = chain.split("->").filter(Boolean);

            let current = base;

            const chainParts = [variable, base];

            for (const p of parts) {

                current = current + "->" + p;
                chainParts.push(current);
            }

            const displayChain = chainParts.join(" → ");

            const range = new vscode.Range(i, line.length, i, line.length);

            decorations.push({
                range: range,
                renderOptions: {
                    after: {
                        contentText: ` // chain: ${displayChain}`
                    }
                }
            });
        }
    }

    return decorations;
}

function showLinkedTraversals(editor) {

    if (!editor) return;

    const decorations = findTraversalLines(editor);

    editor.setDecorations(traversalDecoration, decorations);
}
/* ---------------- EXTENSION ACTIVATE ---------------- */

function activate(context) {

    showLinkedTraversals(vscode.window.activeTextEditor);

    /* highlight when switching files */

    vscode.workspace.onDidChangeTextDocument(() => {

        const editor = vscode.window.activeTextEditor;

        
        showLinkedTraversals(editor);

    });

    vscode.window.onDidChangeActiveTextEditor(editor => {
        showLinkedTraversals(editor);

    });


    /* ---------------- HOVER PROVIDER ---------------- */

    const hoverProvider = vscode.languages.registerHoverProvider(
        ['c', 'cpp'],
        {
            provideHover(document, position) {

                const range = document.getWordRangeAtPosition(position);
                if (!range) return;

                const word = document.getText(range);
                const text = document.getText();

                const pointers = detectPointers(text);
                const references = detectPointerReferences(text);
                const traversals = detectLinkedTraversals(text);

                if (pointers[word]) {

                    const depth = pointers[word];

                    const refChain = buildChain(references, word);

                    const linkedChain = getTraversalChain(traversals, word);

                    let hoverText =

                        `Pointer variable: ${word}

Pointer depth: ${depth}

Reference chain:
${refChain}`;

                    if (linkedChain) {

                        hoverText +=

                            `

Linked list traversal:
${linkedChain}`;
                    }

                    return new vscode.Hover(hoverText);
                }
            }
        });

    context.subscriptions.push(hoverProvider);
    /* ---------------- DEACTIVATE ---------------- */

}

function deactivate() { }

module.exports = {
    activate,
    deactivate
};