# Pawlish website – photo gallery and product showcase

This ZIP includes the earlier service photo-gallery addition and the new informational pet-care product showcase.

## 1. Open the website

1. Extract the ZIP file.
2. Open the `CSWENG-darryl/pawlish` folder in VS Code (or another code editor).
3. Open `index.html` in a browser. For a smoother development workflow, you can use VS Code's Live Server extension.

## 2. Add service gallery photos (earlier contribution)

Put the service photos in `pawlish/images/gallery/` and use these filenames:

| Service tab | Photo filenames |
|---|---|
| Regular Bath | `bath-1.jpg`, `bath-2.jpg` |
| Full Groom | `full-1.jpg`, `full-2.jpg` |
| Cat Grooming | `cat-1.jpg`, `cat-2.jpg` |
| Pawlish Groom | `pawlish-1.jpg`, `pawlish-2.jpg` |

You do not need to fill every slot. Missing files show a filename placeholder instead of a broken-image icon.

## 3. Add the seven product photos (new contribution)

Put the product photos in `pawlish/images/products/` and rename them exactly as follows:

| Product photo | Required filename | What it shows |
|---|---|---|
| Pet Cologne | `pet-cologne.jpg` | Berries, Bubblegum, Strawberry, Powder |
| Ear Cleansing Liquid | `ear-cleanser.jpg` | Guava, Orange |
| Shampoo – Powder | `shampoo-powder.jpg` | Powder scent, 500ml / 250ml |
| Shampoo – Strawberry | `shampoo-strawberry.jpg` | Strawberry scent, 500ml / 250ml |
| Shampoo – Berries | `shampoo-berries.jpg` | Berries scent, 500ml / 250ml |
| Shampoo – Bubblegum | `shampoo-bubblegum.jpg` | Bubblegum scent, 500ml / 250ml |
| Toothpaste | `toothpaste.jpg` | Orange, Cheese |

### If your photo is PNG instead of JPG

Either convert the photo to JPG, or update the matching `src` filename in `pawlish/index.html` to end in `.png`. The extension and spelling must match the actual file exactly. For example, `images/products/pet-cologne.png`.

### Replace a photo later

Keep the same filename and overwrite the old image. Refresh the page. No HTML or JavaScript changes are needed.

## 4. What was changed

- `pawlish/index.html`: retained the existing site content; kept the four service tabs and their service photo slots; added a Products navigation link and a product showcase immediately after Services and before Experience.
- `pawlish/css/style.css`: added responsive styling for the service galleries and product cards, including a four-photo shampoo layout that becomes two columns on smaller screens.
- `pawlish/js/main.js`: added image-load checks so missing service/product photos show friendly placeholders. Existing tab, navigation, and booking code remains in place.
- `pawlish/images/gallery/`: location for the eight optional service-gallery photos.
- `pawlish/images/products/`: location for the seven product showcase photos.

## 5. Important display note

The product section is an informational photo showcase only. It has no prices, cart, checkout, purchase buttons, or sales/contact prompts, and the page states that the products are not offered for sale through the website. Make sure any product display or sale complies with applicable local licensing and consumer-protection requirements.

## 6. Quick troubleshooting

- If a photo does not appear, check its folder, spelling, and extension.
- Make sure the image is directly inside `images/gallery/` or `images/products/`, not inside an extra nested folder.
- Refresh the browser after adding photos. If needed, use `Ctrl + F5` for a hard refresh.
- Keep the `pawlish` folder structure intact when moving or uploading the site.
