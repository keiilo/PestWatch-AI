// Gumagawa ng PestWatch_Training.ipynb mula sa pestwatch_training.py.
// Ang bawat "# %%" ay bagong cell; ang "# %% [markdown]" ay markdown cell.
// Paggamit: node ai-training/build_notebook.js
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'pestwatch_training.py'), 'utf8').replace(/\r\n/g, '\n');
const parts = src.split(/^# %%/m).filter((p) => p.trim() !== '');

const cells = parts.map((part) => {
  const isMarkdown = part.startsWith(' [markdown]');
  let body = part.replace(/^ \[markdown\]/, '').replace(/^\n/, '').replace(/\n+$/, '');
  if (isMarkdown) {
    body = body
      .split('\n')
      .map((line) => line.replace(/^# ?/, ''))
      .join('\n');
  }
  const lines = body.split('\n').map((line, i, all) => (i < all.length - 1 ? line + '\n' : line));
  return isMarkdown
    ? { cell_type: 'markdown', metadata: {}, source: lines }
    : { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: lines };
});

const notebook = {
  nbformat: 4,
  nbformat_minor: 5,
  metadata: {
    accelerator: 'GPU',
    colab: { provenance: [], gpuType: 'T4' },
    kernelspec: { display_name: 'Python 3', name: 'python3' },
    language_info: { name: 'python' },
  },
  cells,
};

fs.writeFileSync(path.join(__dirname, 'PestWatch_Training.ipynb'), JSON.stringify(notebook, null, 1) + '\n');
console.log(`PestWatch_Training.ipynb: ${cells.length} cells`);
