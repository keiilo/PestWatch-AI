# %% [markdown]
# # PestWatch AI — Model Training (YOLOv8n-cls)
#
# Trains the eggplant pest and disease classifier used by `ai-service/main.py`.
#
# **What this notebook does**
# 1. Mounts Google Drive, reads the original PestWatch dataset, and gets the two Roboflow datasets
#    (from Drive if uploaded, otherwise downloaded with a free Roboflow API key in Colab Secrets).
# 2. Downloads three public CC BY 4.0 datasets from Mendeley Data.
# 3. Builds one classification dataset: crops Roboflow bounding boxes, maps every source class to a
#    PestWatch class, drops classes that are out of scope, and splits 80/10/10 **by source image**
#    so augmented copies of one photo never land in both train and test.
# 4. Trains YOLOv8n-cls (224×224, same architecture the app already uses).
# 5. Writes a classification report and confusion matrix (accuracy and F1 per class).
# 6. Exports `best.onnx` and `classes.json` to Drive.
#
# **Before running:** Runtime → Change runtime type → **T4 GPU**. Then Runtime → **Run all**.

# %% [markdown]
# ## 1. Settings — edit these two lines if your Drive folder is different

# %%
# Folder in Google Drive that holds the original dataset and the two Roboflow zips.
DRIVE_DIR = '/content/drive/MyDrive/PestWatch'

# Name of the original dataset inside DRIVE_DIR (a .zip file or a folder).
ORIGINAL_DATASET = 'PestWatch_Classification'

# Roboflow datasets (YOLOv8 detection format). If the zip is in DRIVE_DIR it is used;
# otherwise it is downloaded from Roboflow with the API key saved in Colab Secrets
# (key icon on the left → add ROBOFLOW_API_KEY → turn on "Notebook access").
ROBOFLOW_DATASETS = [
    {
        'zip': 'Eggplant fruit disease detection using YOLOv7.v8i.yolov8.zip',
        'workspace': 'bohol-island-state-university-svkjx',
        'project': 'eggplant-fruit-disease-detection-using-yolov7',
        'version': 8,
    },
    {
        'zip': 'eggplant-pest-detection.v3-ai-pest-detector-v3.yolov8.zip',
        'workspace': 'eggplant-pest-detection-and-classification',
        'project': 'eggplant-pest-detection-a0hnb',
        'version': 3,
    },
]

EPOCHS = 40
IMG_SIZE = 224
SEED = 42

# Mas malaking model (mas accurate). Ang 'n' ay mas mabilis pero mas mababa ang accuracy.
MODEL = 'yolov8s-cls.pt'
RUN_NAME = 'pestwatch_v2'  # bagong pangalan para hindi ituloy ang lumang training

# Ilang litrato ng "hindi talong" ang gagamitin (mula sa Imagenette at Caltech-101)
NOT_EGGPLANT_IMAGES = 1800
MIN_TRAIN_PER_CLASS = 300   # small classes are oversampled in TRAIN only, up to this many images
MAX_TRAIN_PER_CLASS = 1500  # very large classes are capped in TRAIN to keep the classes balanced

# %% [markdown]
# ## 2. Install and mount Drive

# %%
!pip -q install ultralytics==8.3.* scikit-learn matplotlib

from google.colab import drive  # type: ignore  (naka-install lang sa Colab)
drive.mount('/content/drive')

import os
assert os.path.isdir(DRIVE_DIR), f'Drive folder not found: {DRIVE_DIR}'
print(sorted(os.listdir(DRIVE_DIR)))

# %% [markdown]
# ## 3. PestWatch classes and the mapping from every source dataset
#
# Keys are normalised source folder / class names (lowercase, letters and digits only).
# `None` means the class is intentionally left out.

# %%
import re

# Final classes and their type (used by the backend PestSeeder and the app).
PESTWATCH_CLASSES = {
    # pests
    'aphids': 'pest',
    'fruit_shoot_borer': 'pest',
    'whiteflies': 'pest',
    'leafhopper': 'pest',
    'flea_beetle': 'pest',
    'epilachna_beetle': 'pest',
    'melon_thrips': 'pest',
    'spider_mite': 'pest',
    'tobacco_caterpillar': 'pest',
    # diseases
    'leaf_spot': 'disease',
    'fruit_rot': 'disease',
    'mosaic_virus': 'disease',
    'phomopsis_blight': 'disease',
    'wilt': 'disease',
    'little_leaf': 'disease',
    'powdery_mildew': 'disease',
    'bacterial_leaf_spot': 'disease',
    'bacterial_blight': 'disease',
    # healthy
    'healthy': 'healthy',
    # hindi talong (hal. screen, tao, hayop, gamit): para "Not recognized" ang lumabas sa app
    'not_eggplant': 'other',
}

CLASS_MAP = {
    # original PestWatch dataset (names from the current best.onnx metadata)
    'aphids': 'aphids',
    'fruitshootborer': 'fruit_shoot_borer',
    'healthy': 'healthy',
    'leafhopper': 'leafhopper',
    'leafspot': 'leaf_spot',
    'whiteflies': 'whiteflies',
    'otherdefect': None,          # removed on the professor's request
    # Roboflow: eggplant fruit disease
    'fruitrot': 'fruit_rot',
    'fruitborer': 'fruit_shoot_borer',
    'melonthrips': 'melon_thrips',
    # Roboflow: eggplant pest detection v3
    'greenpeachaphids': 'aphids',
    'mexicanbeanbeetles': None,   # American species; Hadda beetle is used for Epilachna instead
    'oxyopesjavanus': None,       # lynx spider, a beneficial predator, not a pest
    # Mendeley pvsv534ccg (Eggplant Leaf Disease Classification)
    'cercospora': 'leaf_spot',
    'curl': None,                 # symptom with many causes
    'fleabeetles': 'flea_beetle',
    'haddabeetles': 'epilachna_beetle',
    'leafhopperjassids': 'leafhopper',
    'magnesiumdeficiency': None,  # nutrient deficiency, not a pest or disease
    'phomopsisblight': 'phomopsis_blight',
    'tmv': 'mosaic_virus',
    'tubacoocaterpillar': 'tobacco_caterpillar',
    'tobaccocaterpillar': 'tobacco_caterpillar',
    'verticilliumwilt': 'wilt',
    # Mendeley 6yg6vktrc2 (SLIF-Brinjal)
    'bacterialblight': 'bacterial_blight',
    'bacterialleafspot': 'bacterial_leaf_spot',
    'bacterialwilt': 'wilt',
    'cercosporaleafspot': 'leaf_spot',
    'littleleaf': 'little_leaf',
    'mosaicvirus': 'mosaic_virus',
    'powderymildew': 'powdery_mildew',
    # Mendeley pwvpb658rm (real-field eggplant leaves)
    'spidermite': 'spider_mite',
}


def norm(name):
    return re.sub(r'[^a-z0-9]', '', name.lower())


def map_class(name):
    """Return the PestWatch class, None to skip, or raise for an unknown name."""
    key = norm(name)
    if key not in CLASS_MAP:
        raise KeyError(f'Unknown source class "{name}" — add it to CLASS_MAP')
    return CLASS_MAP[key]

# %% [markdown]
# ## 4. Download the Mendeley datasets (public, no login)
#
# Only the parts listed in `keep` are used: the augmented copies are skipped so the test set stays honest.

# %%
import urllib.request
import zipfile

RAW = '/content/raw'
os.makedirs(RAW, exist_ok=True)

MENDELEY = [
    {
        'name': 'mendeley_pvsv534ccg',
        'url': 'https://data.mendeley.com/public-files/datasets/pvsv534ccg/files/f9d02209-1d9d-4aca-9fd9-23bbbe5717fa/file_downloaded',
        'keep': 'Dataset (Original BG)/',
    },
    {
        'name': 'mendeley_slif_brinjal',
        'url': 'https://data.mendeley.com/public-files/datasets/6yg6vktrc2/files/dffbcc2f-04aa-482e-9860-646db0c35f4f/file_downloaded',
        'keep': 'SLIF-Brinjal/Raw_Dataset/',
    },
    {
        'name': 'mendeley_spider_mite',
        'url': 'https://data.mendeley.com/public-files/datasets/pwvpb658rm/files/831323b6-d1b1-42d7-b78e-12eb57aff831/file_downloaded',
        'keep': 'Spider_mite/',
    },
]

IMG_EXT = ('.jpg', '.jpeg', '.png', '.bmp', '.webp')


def download(url, dest, attempts=5):
    """
    I-download na may User-Agent (403 Forbidden ang Mendeley sa default na Python download).
    Tinitiyak na kumpleto ang file; kapag naputol ang koneksyon, itinutuloy mula sa naputol.
    """
    headers = {'User-Agent': 'Mozilla/5.0 (PestWatch AI dataset download)'}
    tmp = dest + '.part'
    total = None
    for attempt in range(1, attempts + 1):
        done = os.path.getsize(tmp) if os.path.exists(tmp) else 0
        h = dict(headers)
        if done:
            h['Range'] = f'bytes={done}-'
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=120) as r:
                if done and r.status != 206:
                    done = 0  # hindi sinusuportahan ang Range: magsimula ulit
                length = int(r.headers.get('Content-Length') or 0)
                if total is None:
                    total = done + length if length else None
                with open(tmp, 'ab' if done else 'wb') as f:
                    while True:
                        chunk = r.read(8 * 1024 * 1024)
                        if not chunk:
                            break
                        f.write(chunk)
                        done += len(chunk)
                        if total:
                            print(f'\r  {done / 1e9:.2f} / {total / 1e9:.2f} GB', end='')
        except Exception as e:
            print(f'\n  naputol ang download ({e}), subok {attempt}/{attempts}...')
            continue
        if total is None or done >= total:
            print()
            os.replace(tmp, dest)
            return
        print(f'\n  kulang pa ({done}/{total} bytes), itinutuloy... subok {attempt}/{attempts}')
    raise RuntimeError(f'Hindi makumpleto ang download: {url}')


for ds in MENDELEY:
    zip_path = f'{RAW}/{ds["name"]}.zip'
    out_dir = f'{RAW}/{ds["name"]}'
    # I-download ulit kung wala pa o sira ang zip (hal. naputol ang dating download)
    if not (os.path.exists(zip_path) and zipfile.is_zipfile(zip_path)):
        print('Downloading', ds['name'], '...')
        download(ds['url'], zip_path)
    if not os.path.isdir(out_dir):
        with zipfile.ZipFile(zip_path) as zf:
            members = [
                m for m in zf.namelist()
                if ds['keep'] in m and '__MACOSX' not in m and m.lower().endswith(IMG_EXT)
            ]
            zf.extractall(out_dir, members)
        print(ds['name'], '->', len(members), 'images')

# %% [markdown]
# ## 5. Collect images from every source
#
# Each item is `(pestwatch_class, image_path, crop_box_or_None, group_id)`.
# `group_id` ties augmented Roboflow copies of one photo together for the split.

# %%
import glob
import shutil
from collections import Counter, defaultdict

items = []
skipped = Counter()


def add_folder_dataset(root, source):
    """Folder-per-class datasets: the image's parent folder is its class."""
    for path in sorted(glob.glob(f'{root}/**/*', recursive=True)):
        if not path.lower().endswith(IMG_EXT):
            continue
        src_class = os.path.basename(os.path.dirname(path))
        target = map_class(src_class)
        if target is None:
            skipped[f'{source}:{src_class}'] += 1
            continue
        group = f'{source}:{os.path.splitext(os.path.basename(path))[0]}'
        items.append((target, path, None, group))


def roboflow_group(filename):
    # "IMG_123_jpg.rf.abcdef.jpg" -> "IMG_123": all augmented copies share it
    return filename.split('.rf.')[0]


def fetch_roboflow(ds, out_dir):
    """Use the zip from Drive if it is there, otherwise download it from Roboflow."""
    zip_path = f'{DRIVE_DIR}/{ds["zip"]}'
    if os.path.isfile(zip_path):
        with zipfile.ZipFile(zip_path) as zf:
            zf.extractall(out_dir)
        return
    from google.colab import userdata  # type: ignore  (naka-install lang sa Colab)
    try:
        api_key = userdata.get('ROBOFLOW_API_KEY')
    except Exception:
        raise RuntimeError(
            f'"{ds["zip"]}" is not in {DRIVE_DIR} and no ROBOFLOW_API_KEY is saved in Colab Secrets.'
        )
    import subprocess
    import sys
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'roboflow'], check=True)
    from roboflow import Roboflow  # type: ignore  (naka-install lang sa Colab)
    project = Roboflow(api_key=api_key).workspace(ds['workspace']).project(ds['project'])
    project.version(ds['version']).download('yolov8', location=out_dir, overwrite=True)


def add_roboflow_detection(ds):
    """YOLOv8 detection export: every bounding box becomes one classification crop."""
    zip_name = ds['zip']
    out_dir = f'{RAW}/{norm(zip_name)}'
    if not os.path.isfile(f'{out_dir}/data.yaml'):
        fetch_roboflow(ds, out_dir)
    import yaml  # type: ignore  (naka-install lang sa Colab)
    with open(f'{out_dir}/data.yaml') as f:
        names = yaml.safe_load(f)['names']
    if isinstance(names, dict):
        names = [names[i] for i in sorted(names)]
    for label_path in sorted(glob.glob(f'{out_dir}/*/labels/*.txt')):
        stem = os.path.splitext(os.path.basename(label_path))[0]
        image_dir = os.path.dirname(os.path.dirname(label_path)) + '/images'
        image_path = next((p for p in glob.glob(f'{image_dir}/{glob.escape(stem)}.*')), None)
        if image_path is None:
            continue
        per_class = Counter()  # at most 3 crops per class per photo (crops of one photo overlap)
        with open(label_path) as f:
            for line in f:
                parts = line.split()
                if len(parts) < 5:
                    continue
                src_class = names[int(parts[0])]
                target = map_class(src_class)
                if target is None:
                    skipped[f'{zip_name}:{src_class}'] += 1
                    continue
                if per_class[target] >= 3:
                    continue
                per_class[target] += 1
                box = tuple(float(v) for v in parts[1:5])  # cx, cy, w, h (normalised)
                items.append((target, image_path, box, f'{zip_name}:{roboflow_group(stem)}'))


# original dataset: zip or folder in Drive
original = f'{DRIVE_DIR}/{ORIGINAL_DATASET}'
if os.path.isfile(original + '.zip'):
    original = original + '.zip'
if original.endswith('.zip'):
    out_dir = f'{RAW}/original'
    if not os.path.isdir(out_dir):
        with zipfile.ZipFile(original) as zf:
            zf.extractall(out_dir)
    original = out_dir
assert os.path.isdir(original), f'Original dataset not found: {original}'
add_folder_dataset(original, 'original')

for ds in ROBOFLOW_DATASETS:
    add_roboflow_detection(ds)

for ds in MENDELEY:
    add_folder_dataset(f'{RAW}/{ds["name"]}', ds['name'])


# ---- "not_eggplant": mga litrato ng ibang bagay (Imagenette + Caltech-101) ----
import random
import tarfile

# Mga kategorya ng Caltech-101 na halaman: hindi isasama, para hindi malito sa dahon ng talong
CALTECH_SKIP = {'bonsai', 'lotus', 'sunflower', 'water_lilly', 'strawberry', 'Faces', 'Faces_easy'}


def extract_all(archive, out_dir):
    if archive.endswith('.zip'):
        with zipfile.ZipFile(archive) as zf:
            zf.extractall(out_dir)
    else:
        with tarfile.open(archive) as tf:
            tf.extractall(out_dir)


def collect_not_eggplant():
    random.seed(SEED)
    pool = []

    # Imagenette (mga isda, aso, sasakyan, gusali, gamit)
    tgz = f'{RAW}/imagenette2-160.tgz'
    if not os.path.isdir(f'{RAW}/imagenette2-160'):
        download('https://s3.amazonaws.com/fast-ai-imageclas/imagenette2-160.tgz', tgz)
        extract_all(tgz, RAW)
    pool += [('imagenette', p) for p in sorted(glob.glob(f'{RAW}/imagenette2-160/*/*/*.JPEG'))]

    # Caltech-101 (laptop, cellphone, upuan, at iba pang gamit sa bahay)
    cdir = f'{RAW}/caltech101'
    if not glob.glob(f'{cdir}/**/101_ObjectCategories', recursive=True):
        czip = f'{RAW}/caltech-101.zip'
        download('https://data.caltech.edu/records/mzrjq-6wc02/files/caltech-101.zip?download=1', czip)
        extract_all(czip, cdir)
        for inner in glob.glob(f'{cdir}/**/*.tar.gz', recursive=True) + glob.glob(f'{cdir}/**/*.tar', recursive=True):
            if '101_ObjectCategories' in inner:
                extract_all(inner, os.path.dirname(inner))
    for root in sorted(glob.glob(f'{cdir}/**/101_ObjectCategories', recursive=True)):
        for cat in sorted(os.listdir(root)):
            if cat in CALTECH_SKIP:
                continue
            pool += [('caltech', p) for p in sorted(glob.glob(f'{root}/{cat}/*.jpg'))]

    random.shuffle(pool)
    for source, p in pool[:NOT_EGGPLANT_IMAGES]:
        items.append(('not_eggplant', p, None, f'{source}:{os.path.basename(p)}'))
    print('not_eggplant:', min(len(pool), NOT_EGGPLANT_IMAGES), 'of', len(pool), 'available')


collect_not_eggplant()

counts = Counter(c for c, *_ in items)
print('Images per PestWatch class:')
for c in PESTWATCH_CLASSES:
    print(f'  {c:22s} {counts.get(c, 0):6d}')
print('\nLeft out on purpose:', dict(skipped))
missing = [c for c in PESTWATCH_CLASSES if counts.get(c, 0) == 0]
assert not missing, f'No images found for: {missing}'

# %% [markdown]
# ## 6. Split 80/10/10 by source photo, then write the dataset folders

# %%
import random
from PIL import Image, ImageOps

random.seed(SEED)
DATA = '/content/pestwatch_cls'
shutil.rmtree(DATA, ignore_errors=True)

by_class_group = defaultdict(lambda: defaultdict(list))
for cls, path, box, group in items:
    by_class_group[cls][group].append((path, box))


def save_image(path, box, dest):
    img = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    if box is not None:
        # Context crop: a square around the box, big enough to show the leaf or fruit
        # (like a farmer's close-up photo), not just the tiny lesion or insect.
        cx, cy, w, h = box
        W, H = img.size
        side = max(3 * max(w * W, h * H), 0.4 * min(W, H))
        side = min(side, W, H)
        x1 = min(max(0, cx * W - side / 2), W - side)
        y1 = min(max(0, cy * H - side / 2), H - side)
        img = img.crop((x1, y1, x1 + side, y1 + side))
    img.thumbnail((448, 448))
    img.save(dest, quality=92)
    return True


split_counts = defaultdict(Counter)
for cls, groups in by_class_group.items():
    keys = sorted(groups)
    random.shuffle(keys)
    n = len(keys)
    n_val = max(1, round(n * 0.1))
    n_test = max(1, round(n * 0.1))
    splits = {
        'test': keys[:n_test],
        'val': keys[n_test:n_test + n_val],
        'train': keys[n_test + n_val:],
    }
    for split, split_keys in splits.items():
        os.makedirs(f'{DATA}/{split}/{cls}', exist_ok=True)
        files = [f for k in split_keys for f in groups[k]]
        if split == 'train' and len(files) > MAX_TRAIN_PER_CLASS:
            files = random.sample(files, MAX_TRAIN_PER_CLASS)
        written = []
        for i, (path, box) in enumerate(files):
            dest = f'{DATA}/{split}/{cls}/{i:05d}.jpg'
            try:
                if save_image(path, box, dest):
                    written.append(dest)
            except Exception as e:
                print('skip broken image', path, e)
        # oversample small classes in TRAIN only (duplicates are augmented during training)
        if split == 'train' and written and len(written) < MIN_TRAIN_PER_CLASS:
            extra = MIN_TRAIN_PER_CLASS - len(written)
            for j in range(extra):
                shutil.copy(written[j % len(written)], f'{DATA}/{split}/{cls}/dup{j:05d}.jpg')
            split_counts[split][cls] = MIN_TRAIN_PER_CLASS
        else:
            split_counts[split][cls] = len(written)

print(f'{"class":22s} {"train":>6s} {"val":>5s} {"test":>5s}')
for c in PESTWATCH_CLASSES:
    print(f'{c:22s} {split_counts["train"][c]:6d} {split_counts["val"][c]:5d} {split_counts["test"][c]:5d}')

# %% [markdown]
# ## 7. Train YOLOv8n-cls

# %%
import torch  # type: ignore  (naka-install lang sa Colab)
from ultralytics import YOLO  # type: ignore  (naka-install lang sa Colab)

# GPU kung meron (mas mabilis nang ~10x), CPU kung wala
DEVICE = 0 if torch.cuda.is_available() else 'cpu'
print('torch', torch.__version__, '| CUDA:', torch.version.cuda, '| ginagamit:', 'GPU (T4)' if DEVICE == 0 else 'CPU')

# Naka-save sa Drive ang progress: kapag na-disconnect ang Colab, ituloy mula sa huling epoch
# (Run all ulit; pareho ang hati ng dataset dahil pareho ang SEED).
RUN_DIR = f'{DRIVE_DIR}/runs/{RUN_NAME}'
last_path = f'{RUN_DIR}/weights/last.pt'

if os.path.isfile(last_path):
    print('Itinutuloy ang training mula sa', last_path)
    # Kapag na-save ang checkpoint sa CPU, walang laman ang GradScaler at mag-e-error ang resume
    # sa GPU ("source state dict is empty"). Lagyan ng bagong GradScaler bago ituloy.
    if DEVICE == 0:
        _ck = torch.load(last_path, map_location='cpu', weights_only=False)
        if not _ck.get('scaler'):
            _ck['scaler'] = torch.amp.GradScaler('cuda').state_dict()
            torch.save(_ck, last_path)
            print('Inayos ang GradScaler ng checkpoint (galing sa CPU)')
        del _ck
    # device: para hindi makuha ang lumang 'cpu' na setting mula sa checkpoint
    try:
        results = YOLO(last_path).train(resume=True, device=DEVICE)
    except AssertionError as e:
        # Tapos na ang training (hal. early stopping): wala nang itutuloy, diretso sa evaluate/export
        if 'nothing to resume' not in str(e):
            raise
        print('Tapos na ang training; gagamitin ang best.pt para sa evaluate at export.')
else:
    model = YOLO(MODEL)
    results = model.train(
        data=DATA,
        epochs=EPOCHS,
        imgsz=IMG_SIZE,
        batch=64,
        patience=8,
        seed=SEED,
        project=f'{DRIVE_DIR}/runs',
        name=RUN_NAME,
        exist_ok=True,
        device=DEVICE,
    )
best_path = f'{RUN_DIR}/weights/best.pt'

# %% [markdown]
# ## 8. Evaluate on the held-out TEST set (accuracy, F1, confusion matrix)

# %%
import json
import matplotlib.pyplot as plt  # type: ignore  (naka-install lang sa Colab)
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix, ConfusionMatrixDisplay  # type: ignore  (naka-install lang sa Colab)

best = YOLO(best_path)
names = best.names  # index -> class name, same order as the exported ONNX
y_true, y_pred = [], []
for cls in sorted(os.listdir(f'{DATA}/test')):
    for path in glob.glob(f'{DATA}/test/{cls}/*.jpg'):
        r = best.predict(path, imgsz=IMG_SIZE, verbose=False)[0]
        y_true.append(cls)
        y_pred.append(names[int(r.probs.top1)])

labels = [names[i] for i in sorted(names)]
report = classification_report(y_true, y_pred, labels=labels, digits=3, zero_division=0)
print(report)

cm = confusion_matrix(y_true, y_pred, labels=labels)
fig, ax = plt.subplots(figsize=(14, 12))
ConfusionMatrixDisplay(cm, display_labels=labels).plot(ax=ax, xticks_rotation=90, colorbar=False)
plt.title('PestWatch AI — confusion matrix (test set)')
plt.tight_layout()
plt.savefig('/content/confusion_matrix.png', dpi=150)
plt.show()

acc = float(np.mean(np.array(y_true) == np.array(y_pred)))
macro_f1 = classification_report(y_true, y_pred, labels=labels, output_dict=True, zero_division=0)['macro avg']['f1-score']
print(f'Test accuracy: {acc:.3f}   Macro F1: {macro_f1:.3f}   (capstone target: 0.85)')

# %% [markdown]
# ## 9. Export ONNX and save everything to Drive

# %%
onnx_path = best.export(format='onnx', imgsz=IMG_SIZE, simplify=True)

OUT = f'{DRIVE_DIR}/model_output'
os.makedirs(OUT, exist_ok=True)
shutil.copy(onnx_path, f'{OUT}/best.onnx')
shutil.copy(best_path, f'{OUT}/best.pt')
shutil.copy('/content/confusion_matrix.png', f'{OUT}/confusion_matrix.png')
with open(f'{OUT}/classification_report.txt', 'w') as f:
    f.write(report)
    f.write(f'\nTest accuracy: {acc:.4f}\nMacro F1: {macro_f1:.4f}\n')
with open(f'{OUT}/classes.json', 'w') as f:
    json.dump(
        [{'index': i, 'name': names[i], 'type': PESTWATCH_CLASSES[names[i]]} for i in sorted(names)],
        f,
        indent=2,
    )
with open(f'{OUT}/dataset_counts.json', 'w') as f:
    json.dump({s: dict(c) for s, c in split_counts.items()}, f, indent=2)

print('Saved to', OUT)
print(sorted(os.listdir(OUT)))
