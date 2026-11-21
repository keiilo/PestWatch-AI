# PestWatch AI: Model Training

Trains and fine-tunes the eggplant pest and disease classifier (`ai-service/best.onnx`) on Google Colab.

## Files

| File | Purpose |
|---|---|
| `PestWatch_Training.ipynb` | **The notebook to run** (and the source of truth): builds the dataset, trains, evaluates, exports ONNX |
| `pestwatch_training.py`, `build_notebook.js` | Older generator for the notebook. **Out of date:** it does not have the field-photo fine-tune. Do not rebuild the notebook from it. |
| `classification_report_v2_epoch*.txt`, `results.csv` | Reports from earlier training runs |

## Classes (20)

| Type | Classes |
|---|---|
| Pest | aphids, fruit_shoot_borer, whiteflies, leafhopper, flea_beetle, epilachna_beetle, melon_thrips, spider_mite, tobacco_caterpillar |
| Disease | leaf_spot, fruit_rot, mosaic_virus, phomopsis_blight, wilt, little_leaf, powdery_mildew, bacterial_leaf_spot, bacterial_blight |
| Healthy | healthy |
| Other | not_eggplant (screens, people, animals, objects from Imagenette and Caltech-101, without plant categories) |

`other_defect` was removed. Left out on purpose: Mexican bean beetle (Hadda beetle is the Epilachna species
found on eggplant), *Oxyopes javanus* (a beneficial lynx spider), leaf curl and magnesium deficiency
(not a single pest or disease).

## How to run (full training)

1. Put the original dataset `PestWatch_Classification` (zip or folder, one subfolder per class) in a
   Google Drive folder (default `MyDrive/PestWatch`).
2. The two Roboflow datasets are used from that folder if uploaded. Otherwise the notebook downloads them:
   create a free Roboflow account, copy the API key (Settings → API Keys), and in Colab open
   **Secrets** (key icon) → add `ROBOFLOW_API_KEY` → turn on **Notebook access**.
3. Open `PestWatch_Training.ipynb` in Google Colab. Runtime → Change runtime type → **T4 GPU**.
4. Check `DRIVE_DIR` and `ORIGINAL_DATASET` in the settings cell.
5. Runtime → **Run all**. The Mendeley datasets are downloaded by the notebook.
6. If the Colab session disconnects, **Run all** again: training resumes from `MyDrive/PestWatch/runs/<RUN_NAME>/weights/last.pt`.
7. Results are saved to `MyDrive/PestWatch/model_output/`:
   `best.onnx`, `best.pt`, `classes.json`, `classification_report.txt`, `confusion_matrix.png`, `dataset_counts.json`.

## Fine-tuning on field photos

Field photos taken by the team make the model work better on real farms.

1. Put them in `MyDrive/PestWatch/field_photos/<class>/` (or a `field_photos.zip`), one folder per class.
   Folder names may be written with or without underscores (`leaf_spot` or `leafspot`). Use JPG, PNG or WEBP (not HEIC).
   A Drive shortcut to a shared folder works.
2. In the settings cell set `FIELD_FINETUNE = True`. Training then starts from the v2 `best.pt`
   (`runs/pestwatch_v2`) as run `pestwatch_v3_field`, 15 epochs.
3. Field photos get their own split (20% test, 10% val) and are repeated 3 times in train (`FIELD_REPEAT`).
   The other datasets keep the same split as before.
4. Run all. The evaluation prints **Field photo accuracy**: accuracy on field photos the model has never seen.

Tips: close-up photos of one leaf or fruit, good light, at least 20–50 per class. Add `not_eggplant`
photos (birds, other crops, weeds, soil, hands) and healthy fruit to reduce false alarms.

## Results

Same test photos for both models (the dataset split is deterministic):

| Model | Dataset test (1,328) | Field test (204) |
|---|---|---|
| v2 (epoch 18) | 96.4% (macro F1 0.877 on its own test set) | 40.2% |
| **v3 field fine-tune (installed)** | **95.3%** (macro F1 0.834) | **59.8%** |

An ensemble of v2 and v3 was also tested: the more weight on v2, the lower the field accuracy, so v3 alone is used.
Weak spots: confusion between fruit_rot and fruit_shoot_borer, leaf_spot vs bacterial_leaf_spot,
some non-eggplant objects and healthy fruit with low confidence.

## Data preparation choices

- **No augmented copies in the test set.** Only the original images of the Mendeley datasets are used
  (`Dataset (Original BG)`, `Raw_Dataset`), and the split is made per source photo, so Roboflow's
  augmented copies of one photo stay in the same split.
- **Deterministic split.** File lists are sorted, so every Run all produces the same train/val/test split.
- **Context crops for detection datasets.** Roboflow boxes are small (fruit borer holes are about 0.7%
  of the photo), so each box becomes a square crop of at least 40% of the photo, similar to a farmer's
  close-up. At most 3 crops per class per photo.
- **Balancing.** Train only: classes under 300 images are oversampled, classes over 1,500 are capped.

## Dataset sources (all CC BY 4.0, cite in the manuscript)

- Eggplant Leaf Disease Classification — Mendeley Data, `pvsv534ccg` v3. https://data.mendeley.com/datasets/pvsv534ccg
- SLIF-Brinjal: An In-Field Leaf Dataset for Disease Recognition — Mendeley Data, `6yg6vktrc2` v1. https://data.mendeley.com/datasets/6yg6vktrc2/1
- A Multi-Class Real-Field Eggplant Leaf Disease Dataset — Mendeley Data, `pwvpb658rm` v2. https://data.mendeley.com/datasets/pwvpb658rm/2
- Eggplant fruit disease detection using YOLOv7 (v8) — Roboflow Universe export
- eggplant-pest-detection v3 (ai-pest-detector) — Roboflow Universe export
- Imagenette and Caltech-101 (for `not_eggplant`)
- Original PestWatch dataset and the team's field photos

## After training

1. Download `best.onnx` from `MyDrive/PestWatch/model_output/`.
2. Compare it with the installed model on the same test photos before replacing it.
3. Copy it to `ai-service/best.onnx` (keep the old one as `best_v*.onnx`) and restart the AI service.

If you add or rename classes, also update the backend `PestSeeder`, the IPM translations in
`backend/lang/*/pest_content.php`, and the mobile labels in `mobile/src/i18n`.
