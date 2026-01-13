# CATLLS Portfolio Website

A static portfolio website featuring a retro cyberpunk/neon pink aesthetic, built with HTML, CSS, and Vanilla JavaScript.

## 🚀 Deployment to GitHub Pages

To deploy this website to GitHub Pages, follow these steps:

1.  **Initialize Git**:
    ```bash
    git init
    git add .
    git commit -m "Initial commit"
    ```

2.  **Push to GitHub**:
    - Create a new repository on GitHub.
    - Link your local repository to the remote:
      ```bash
      git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
      git branch -M main
      git push -u origin main
      ```

3.  **Enable GitHub Pages**:
    - Go to your repository **Settings**.
    - Click on **Pages** in the left sidebar.
    - Under **Build and deployment**, select **Source** as "Deploy from a branch".
    - Select **Branch** as `main` and folder as `/ (root)`.
    - Click **Save**.

Your site will be live at `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`.

## 🛠 Features

- **Responsive Design**: Adapts to mobile and desktop screens.
- **Starfield Animation**: Custom HTML5 Canvas starfield with twinkling and shooting star effects.
- **Neon Aesthetics**: Glowing borders and retro pixel fonts.
- **Application Showcase**: Grid layout for displaying project links.

## 📂 Project Structure

- `index.html`: Main HTML file.
- `css/style.css`: All styles.
- `js/main.js`: Starfield animation logic.
- `assets/images/`: Image resources.
