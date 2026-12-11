document.addEventListener('DOMContentLoaded', () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    // --- 40+ CURSIVE FONTS PRE-TYPED ---
    const cursiveFonts = [
        "Caveat", "Dancing Script", "Alex Brush", "La Belle Aurore", "Homemade Apple", 
        "Patrick Hand", "Just Another Hand", "Sue Ellen Francisco", "Reenie Beanie", 
        "Indie Flower", "Shadows Into Light", "Kalam", "Great Vibes", "Pacifico", 
        "Satisfy", "Sacramento", "Allura", "Pinyon Script", "Tangerine", "Parisienne", 
        "Yellowtail", "Courgette", "Cookie", "Marck Script", "Handlee", 
        "Nanum Pen Script", "Cedarville Cursive", "Mr Dafoe", "Great Vibes", 
        "Leckerli One", "Lobster Two", "Merienda", "Amita", "Kaushan Script", 
        "Playball", "Berkshire Swash", "Rochester", "Norican", "Delius", 
        "Coming Soon", "Zeyada", "Nothing You Could Do"
    ];

    // UI Elements
    const textInput = document.getElementById('textInput');
    const paperContent = document.getElementById('paperContent');
    const paper = document.getElementById('paper');
    const fontSelect = document.getElementById('fontSelect');
    const paperSelect = document.getElementById('paperSelect');
    const inkColor = document.getElementById('inkColor');
    const downloadBtn = document.getElementById('downloadBtn');
    const consentCheck = document.getElementById('consentCheck');
    const pdfUpload = document.getElementById('pdfUpload');
    const uploadStatus = document.getElementById('uploadStatus');

    // --- POPULATE THE DROPDOWN ---
    cursiveFonts.forEach(font => {
        const option = document.createElement('option');
        option.value = font;
        option.textContent = font;
        fontSelect.appendChild(option);
    });

    // --- DYNAMIC FONT LOADER ---
    function loadGoogleFont(fontName) {
        const formattedName = fontName.replace(/ /g, '+');
        const linkId = `font-${formattedName}`;
        if (document.getElementById(linkId)) return;

        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = `https://fonts.googleapis.com/css2?family=${formattedName}&display=swap`;
        document.head.appendChild(link);
    }

    // --- CHAOS ENGINE (Human imperfections) ---
    function renderHandwriting(text) {
        if (!text.trim()) {
            paperContent.innerHTML = '<span style="color: #9ca3af; font-style: italic; font-size: 20px; font-family: sans-serif;">Your handwritten notes will appear here...</span>';
            return;
        }

        const lines = text.split('\n');
        let htmlContent = '';

        lines.forEach((line) => {
            if (line.trim() === '') {
                htmlContent += '<div style="height: 40px;"></div>';
                return;
            }

            const tilt = (Math.random() * 2.0 - 1.0).toFixed(2); 
            const marginLeft = (Math.random() * 8 - 2).toFixed(1);
            const opacity = (Math.random() * 0.15 + 0.85).toFixed(2);

            htmlContent += `<div style="transform: rotate(${tilt}deg); margin-left: ${marginLeft}px; opacity: ${opacity}; line-height: 40px;">${line}</div>`;
        });

        paperContent.innerHTML = htmlContent;
    }

    // --- EVENT LISTENERS ---

    // 1. Handle Font Selection from Dropdown
    fontSelect.addEventListener('change', (e) => {
        const selectedFont = e.target.value;
        
        // Load font if not already loaded
        loadGoogleFont(selectedFont);
        
        // Apply font
        paperContent.style.fontFamily = `'${selectedFont}', cursive`;
        
        // Wait for the font to render, then re-apply the chaos engine
        document.fonts.load(`32px '${selectedFont}'`).then(() => {
            renderHandwriting(textInput.value);
        });
    });

    // 2. Live Typing
    textInput.addEventListener('input', () => renderHandwriting(textInput.value));

    // 3. Ink Color
    inkColor.addEventListener('input', (e) => paperContent.style.color = e.target.value);

    // 4. Paper Style
    paperSelect.addEventListener('change', (e) => {
        paper.className = 'paper';
        paper.classList.add(`paper-${e.target.value}`);
    });

    // 5. PDF Extraction
    pdfUpload.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        uploadStatus.textContent = "⏳ Reading PDF...";
        uploadStatus.style.color = "#d97706";

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            let fullText = "";
            
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ') + "\n\n";
                fullText += pageText;
            }

            textInput.value = fullText.trim();
            renderHandwriting(textInput.value);
            uploadStatus.textContent = "✅ PDF Extracted!";
            uploadStatus.style.color = "#059669";

        } catch (error) {
            console.error(error);
            uploadStatus.textContent = "❌ Error reading PDF.";
            uploadStatus.style.color = "#dc2626";
        }
    });

    // 6. Download PDF
    downloadBtn.addEventListener('click', async () => {
        if (!consentCheck.checked) return alert("Please check the consent box.");
        if (!textInput.value.trim()) return alert("Please add some text first!");

        const originalText = downloadBtn.textContent;
        downloadBtn.textContent = 'Generating High-Quality PDF...';
        downloadBtn.disabled = true;

        try {
            await document.fonts.ready; // Ensure fonts are fully loaded

            const canvas = await html2canvas(paper, { scale: 2, useCORS: true, backgroundColor: '#fcfbfa' });
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
            pdf.save('Handwritten-Notes.pdf');
        } catch (error) {
            console.error(error);
            alert("Error generating PDF.");
        } finally {
            downloadBtn.textContent = originalText;
            downloadBtn.disabled = false;
        }
    });

    // Initialize defaults
    fontSelect.value = "Dancing Script"; // Default smooth joined font
    loadGoogleFont("Dancing Script");
    paperContent.style.fontFamily = "'Dancing Script', cursive";
    renderHandwriting(textInput.value);
});