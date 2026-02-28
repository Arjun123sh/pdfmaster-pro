const express = require('express');
const multer = require('multer');
const { pdf: pdfToImg } = require('pdf-to-img');
const JSZip = require('jszip');
const { PDFDocument } = require('pdf-lib');
const cors = require('cors');
const { imageSize } = require('image-size');
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");


const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());


function runPython(mode, inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const command = `powershell python pdf_to_docx.py ${mode} "${inputPath}" "${outputPath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(stderr);
      } else {
        resolve(stdout);
      }
    });
  });
}

/**
 * 1. PDF TO JPG (ZIP)
 */
app.post('/convert', upload.single('file'), async (req, res) => {
    try {
        const scale = parseFloat(req.body.scale) || 2;
        const document = await pdfToImg(req.file.buffer, { scale });
        const zip = new JSZip();
        
        let pageNum = 1;
        for await (const image of document) {
            zip.file(`page_${pageNum}.jpg`, image);
            pageNum++;
        }

        const zipContent = await zip.generateAsync({ type: 'nodebuffer' });
        res.set({
            'Content-Type': 'application/zip',
            'Content-Disposition': 'attachment; filename="converted_images.zip"',
        });
        res.send(zipContent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "JPG conversion failed" });
    }
});

/**
 * 2. PDF TO PNG (ZIP)
 */
app.post('/convert-to-png', upload.single('file'), async (req, res) => {
    try {
        const scale = parseFloat(req.body.scale) || 2;
        const document = await pdfToImg(req.file.buffer, { scale });
        const zip = new JSZip();
        
        let pageNum = 1;
        for await (const image of document) {
            zip.file(`page_${pageNum}.png`, image);
            pageNum++;
        }

        const zipContent = await zip.generateAsync({ type: 'nodebuffer' });
        res.set({
            'Content-Type': 'application/zip',
            'Content-Disposition': 'attachment; filename="pdf_pages.zip"',
        });
        res.send(zipContent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "PNG conversion failed" });
    }
});

/**
 * 3. IMAGES TO PDF
 */
app.post('/images-to-pdf', upload.array('files', 50), async (req, res) => {
    try {
        const pdfDoc = await PDFDocument.create();

        for (const file of req.files) {
            try {
                const dimensions = imageSize(file.buffer);
                const type = dimensions.type; 

                let image;
                if (type === 'png') {
                    image = await pdfDoc.embedPng(file.buffer);
                } else if (type === 'jpg' || type === 'jpeg') {
                    image = await pdfDoc.embedJpg(file.buffer);
                } else {
                    continue;
                }

                const page = pdfDoc.addPage();
                const { width, height } = page.getSize();
                const scaled = image.scaleToFit(width - 40, height - 40);

                page.drawImage(image, {
                    x: (width - scaled.width) / 2,
                    y: (height - scaled.height) / 2,
                    width: scaled.width,
                    height: scaled.height,
                });
            } catch (err) {
                console.error(`Skipping file ${file.originalname}:`, err.message);
            }
        }

        const pdfBytes = await pdfDoc.save();
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="images.pdf"',
        });
        res.send(Buffer.from(pdfBytes));
    } catch (error) {
        res.status(500).json({ error: "Failed to generate PDF" });
    }
});

/**
 * 4. PDF TO WORD (.docx)
 */
app.post("/pdf-to-word", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const inputPath = path.join(__dirname, "input.pdf");
    const outputPath = path.join(__dirname, "output.docx");

    fs.writeFileSync(inputPath, req.file.buffer);

    const command = `powershell python pdf_to_docx.py "${inputPath}" "${outputPath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(stderr);
        return res.status(500).json({ error: "Conversion failed" });
      }

      if (!fs.existsSync(outputPath)) {
        return res.status(500).json({ error: "DOCX not generated" });
      }

      const fileBuffer = fs.readFileSync(outputPath);

      res.set({
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="converted.docx"',
      });

      res.send(fileBuffer);

      // Cleanup
      fs.unlinkSync(inputPath);
      fs.unlinkSync(outputPath);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/word-to-pdf", upload.single("file"), async (req, res) => {
  try {
    const inputPath = path.join(__dirname, "input.docx");
    const outputPath = path.join(__dirname, "output.pdf");

    fs.writeFileSync(inputPath, req.file.buffer);

    await runPython("docx2pdf", inputPath, outputPath);

    const fileBuffer = fs.readFileSync(outputPath);

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="converted.pdf"',
    });

    res.send(fileBuffer);

    fs.unlinkSync(inputPath);
    fs.unlinkSync(outputPath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Conversion failed" });
  }
});

app.post("/pdf-to-excel", upload.single("file"), async (req, res) => {
  try {
    const inputPath = path.join(__dirname, "input.pdf");
    const outputPath = path.join(__dirname, "output.xlsx");

    fs.writeFileSync(inputPath, req.file.buffer);

    await runPython("pdf2excel", inputPath, outputPath);

    const fileBuffer = fs.readFileSync(outputPath);

    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="converted.xlsx"',
    });

    res.send(fileBuffer);

    fs.unlinkSync(inputPath);
    fs.unlinkSync(outputPath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "PDF to Excel conversion failed" });
  }
});

const PORT = 3001;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
