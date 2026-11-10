# PestWatch AI — Model Training

Retrains the eggplant pest and disease classifier (`ai-service/best.onnx`) with more classes.

## Files

| File | Purpose |
|---|---|
| `PestWatch_Training.ipynb` | Colab notebook: builds the dataset, trains, evaluates, exports ONNX |
| `pestwatch_training.py` | Source of the notebook (edit this, then rebuild) |
| `build_notebook.js` | Rebuilds the notebook: `node ai-training/build_notebook.js` |

## How to run

1. Put the original dataset `PestWatch_Classification` (zip or folder, one subfolder per class) in a
   Google Drive folder (default `MyDrive/PestWatch`).
2. The two Roboflow datasets are used from that folder if uploaded. Otherwise the notebook downloads them:
   create a free Roboflow account, copy the API key (Settings → API Keys), and in Colab open
   **Secrets** (key icon) → add `ROBOFLOW_API_KEY` → turn on **Notebook access**.
3. Open `PestWatch_Training.ipynb` in Google Colab. Runtime → Change runtime type → **T4 GPU**.
4. Check `DRIVE_DIR` and `ORIGINAL_DATASET` in the first code cell.
5. Runtime → **Run all**. The Mendeley datasets are downloaded by the notebook.
6. Results are saved to `MyDrive/PestWatch/model_output/`:
   `best.onnx`, `best.pt`, `classes.json`, `classification_report.txt`, `confusion_matrix.png`, `dataset_counts.json`.

## Classes (19)

| Type | Classes |
|---|---|
| Pest | aphids, fruit_shoot_borer, whiteflies, leafhopper, flea_beetle, epilachna_beetle, melon_thrips, spider_mite, tobacco_caterpillar |
| Disease | leaf_spot, fruit_rot, mosaic_virus, phomopsis_blight, wilt, little_leaf, powdery_mildew, bacterial_leaf_spot, bacterial_blight |
| Healthy | healthy |

`other_defect` was removed. Left out on purpose: Mexican bean beetle (Hadda beetle is the Epilachna species
found on eggplant), *Oxyopes javanus* (a beneficial lynx spider), leaf curl and magnesium deficiency
(not a single pest or disease).

## Data preparation choices

- **No augmented copies in the test set.** Only the original images of the Mendeley datasets are used
  (`Dataset (Original BG)`, `Raw_Dataset`), and the split is made per source photo, so Roboflow's
  augmented copies of one photo stay in the same split.
- **Context crops for detection datasets.** Roboflow boxes are small (fruit borer holes are about 0.7%
  of the photo), so each box becomes a square crop of at least 40% of the photo, similar to a farmer's
  close-up. At most 3 crops per class per photo.
- **Balancing.** Train only: classes under 300 images are oversampled, classes over 1,500 are capped.
- The test accuracy measures these public datasets. Field photos from Roxas, Oriental Mindoro should be
  tested separately before reporting the 85% accuracy / F1 target.

## Dataset sources (all CC BY 4.0, cite in the manuscript)

- Eggplant Leaf Disease Classification — Mendeley Data, `pvsv534ccg` v3. https://data.mendeley.com/datasets/pvsv534ccg
- SLIF-Brinjal: An In-Field Leaf Dataset for Disease Recognition — Mendeley Data, `6yg6vktrc2` v1. https://data.mendeley.com/datasets/6yg6vktrc2/1
- A Multi-Class Real-Field Eggplant Leaf Disease Dataset — Mendeley Data, `pwvpb658rm` v2. https://data.mendeley.com/datasets/pwvpb658rm/2
- Eggplant fruit disease detection using YOLOv7 (v8) — Roboflow Universe export
- eggplant-pest-detection v3 (ai-pest-detector) — Roboflow Universe export
- Original PestWatch dataset (aphids, fruit and shoot borer, healthy, leafhopper, leaf spot, whiteflies)

## After training

Send the files in `model_output/` back so the app can be updated: `ai-service/main.py` (`CLASSES`),
the backend `PestSeeder` and IPM recommendations, and the mobile translations for the new classes.
