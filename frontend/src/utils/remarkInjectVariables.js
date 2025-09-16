export function remarkInjectVariables(variables) {
  return function transformer(tree, vfile) {
    vfile.data = {
      ...(vfile.data || {}),
      ...variables,
    };
  };
}