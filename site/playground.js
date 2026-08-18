const examples = {
  multiply: `const A = new Matrix([
  [1, 2, 3],
  [4, 5, 6],
]);
const B = new Matrix([
  [7, 8],
  [9, 10],
  [11, 12],
]);

return A.mmul(B);`,
  inverse: `const A = new Matrix([
  [2, 3, 5],
  [4, 1, 6],
  [1, 3, 0],
]);

const inv = inverse(A);
return A.mmul(inv);`,
  svd: `const A = new Matrix([
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 10],
]);

const svd = new SVD(A);
return {
  singularValues: svd.diagonal,
  rank: svd.rank,
};`,
  leastSquares: `const A = new Matrix([
  [3, 1],
  [4.25, 1],
  [5.5, 1],
  [8, 1],
]);
const b = Matrix.columnVector([4.5, 4.25, 5.5, 5.5]);
const x = solve(A, b);

return {
  x: x.to1DArray(),
  residualNorm: Matrix.sub(b, A.mmul(x)).norm(),
};`,
};

const editor = document.querySelector('#editor');
const output = document.querySelector('#output');
const exampleSelect = document.querySelector('#example');
const runButton = document.querySelector('#run');
const copyButton = document.querySelector('#copy-install');

function formatValue(value) {
  if (value == null) return String(value);
  if (typeof value.toString === 'function' && value.constructor?.name?.includes('Matrix')) {
    return value.toString();
  }
  if (Array.isArray(value)) return JSON.stringify(value, null, 2);
  if (typeof value === 'object') {
    const plain = {};
    for (const [key, item] of Object.entries(value)) {
      plain[key] = item && typeof item.to1DArray === 'function' ? item.to1DArray() : item;
    }
    return JSON.stringify(plain, null, 2);
  }
  return String(value);
}

function run() {
  output.classList.remove('error');
  if (typeof matrixkit === 'undefined') {
    output.classList.add('error');
    output.textContent =
      'The library bundle is not on this page yet. Push to main to deploy it, or run npm run compile and copy matrix.umd.js into site/.';
    return;
  }

  try {
    const {
      Matrix,
      inverse,
      solve,
      SingularValueDecomposition,
      SVD,
    } = matrixkit;
    const factory = new Function(
      'Matrix',
      'inverse',
      'solve',
      'SingularValueDecomposition',
      'SVD',
      editor.value,
    );
    const result = factory(Matrix, inverse, solve, SingularValueDecomposition, SVD);
    output.textContent = formatValue(result);
  } catch (error) {
    output.classList.add('error');
    output.textContent = error.stack || String(error);
  }
}

exampleSelect.addEventListener('change', () => {
  editor.value = examples[exampleSelect.value];
  run();
});

runButton.addEventListener('click', run);

copyButton?.addEventListener('click', async () => {
  const command = 'npm install matrixkit-js';
  try {
    await navigator.clipboard.writeText(command);
    copyButton.textContent = 'Copied';
    setTimeout(() => {
      copyButton.textContent = 'Copy';
    }, 1400);
  } catch {
    copyButton.textContent = 'Copy failed';
  }
});

editor.value = examples.multiply;
window.addEventListener('load', run);
