# JSON-Driven Personal Portfolio Website

Author: Sittie Aliyah P. Pandita 
Course: IT 110 – Final Project

## Description
A personal portfolio website whose content (profile, skills, projects, education, contact and social links) is stored in `data/portfolio.json`. JavaScript loads the file with `fetch()` and builds the page with DOM manipulation, so adding a new project, skill, education record, or social link only requires editing the JSON file.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), vanilla JavaScript, JSON, GitHub Pages

## Features
- Content loaded from `data/portfolio.json` with `fetch()`, `response.ok` check, `response.json()`, and `try/catch`
- Loading message and visible error message (with a "Try again" button)
- Dynamic rendering of skills, projects, education, and social links
- Mobile menu, dark/light mode (remembered), project filter, back-to-top button, active navigation link
- Responsive layout for desktop, tablet, and mobile
- Semantic HTML5, visible keyboard focus, skip link, descriptive alt text

## Project Structure
index.html
README.md
data/portfolio.json
css/style.css
js/script.js
images/ (profile.jpg, project1.jpg, project2.jpg, project3.jpg)


## Links
- Repository: https://github.com/ahleia/REPOSITORY-NAME
- Live site: https://ahleia.github.io/REPOSITORY-NAME/

## Screenshots
![Desktop view](screenshots/desktop.png)
![Mobile view](screenshots/mobile.png)

## Run locally
`fetch()` does not work with `file://`. Use a local server, e.g. VS Code "Live Server" or `python -m http.server`.
