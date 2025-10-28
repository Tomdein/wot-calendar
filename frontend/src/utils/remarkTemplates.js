import { visit } from 'unist-util-visit';

export function remarkTemplates(variables = {}) {
  return function transformer(tree) {
    // Process text nodes
    visit(tree, 'text', (node) => {
      if (node.value && typeof node.value === 'string') {
        node.value = replaceTemplates(node.value, variables);
      }
    });

    // Process code nodes (inline code)
    visit(tree, 'inlineCode', (node) => {
      if (node.value && typeof node.value === 'string') {
        node.value = replaceTemplates(node.value, variables);
      }
    });

    // Process code blocks
    visit(tree, 'code', (node) => {
      if (node.value && typeof node.value === 'string') {
        node.value = replaceTemplates(node.value, variables);
      }
    });
  };
}

function replaceTemplates(text, variables) {
  return text.replace(/\{\{([^}]+)\}\}/g, (match, variableName) => {
    const trimmedName = variableName.trim();
    if (variables.hasOwnProperty(trimmedName)) {
      return variables[trimmedName];
    }
    // Return the original template if variable not found
    return match;
  });
}
