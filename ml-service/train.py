"""Train the skin classifier (MobileNetV2 transfer learning).

Dataset layout (folder names must match class_names.json):
  dataset/
    Acne/ *.jpg
    Eczema/ ...
    Fungal Infection/ ...
    Melanoma/ ...
    Psoriasis/ ...
    Rosacea/ ...
    Vitiligo/ ...
Good public sources: Kaggle "Skin diseases image dataset", HAM10000 (melanoma), DermNet.
Run:  python train.py
"""
import json, os
import tensorflow as tf

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "dataset")
CLASSES = json.load(open(os.path.join(BASE, "class_names.json")))

train = tf.keras.utils.image_dataset_from_directory(
    DATA, class_names=CLASSES, validation_split=0.2, subset="training",
    seed=42, image_size=(224, 224), batch_size=32)
val = tf.keras.utils.image_dataset_from_directory(
    DATA, class_names=CLASSES, validation_split=0.2, subset="validation",
    seed=42, image_size=(224, 224), batch_size=32)

aug = tf.keras.Sequential([
    tf.keras.layers.RandomFlip("horizontal"),
    tf.keras.layers.RandomRotation(0.1),
    tf.keras.layers.RandomZoom(0.1),
])
prep = tf.keras.applications.mobilenet_v2.preprocess_input

base = tf.keras.applications.MobileNetV2(input_shape=(224, 224, 3), include_top=False, weights="imagenet")
base.trainable = False

inputs = tf.keras.Input(shape=(224, 224, 3))
x = aug(inputs)
x = prep(x)
x = base(x, training=False)
x = tf.keras.layers.GlobalAveragePooling2D()(x)
x = tf.keras.layers.Dropout(0.3)(x)
outputs = tf.keras.layers.Dense(len(CLASSES), activation="softmax")(x)
model = tf.keras.Model(inputs, outputs)

model.compile(optimizer=tf.keras.optimizers.Adam(1e-3),
              loss="sparse_categorical_crossentropy", metrics=["accuracy"])
print("== Stage 1: train the new head ==")
model.fit(train, validation_data=val, epochs=8)

print("== Stage 2: fine-tune top layers ==")
base.trainable = True
for layer in base.layers[:-30]:
    layer.trainable = False
model.compile(optimizer=tf.keras.optimizers.Adam(1e-5),
              loss="sparse_categorical_crossentropy", metrics=["accuracy"])
model.fit(train, validation_data=val, epochs=6)

os.makedirs(os.path.join(BASE, "model"), exist_ok=True)
model.save(os.path.join(BASE, "model", "skin_model.keras"))
print("Saved model/skin_model.keras  -> restart app.py to use it")
