require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const axios = require("axios");
const csv = require("csv-parser");

const stream = require("stream");

const multer = require("multer"); //hndles file upload
const XLSX = require("xlsx"); //reads Excel

const Ticket = require("./models/Ticket"); //stores data in MongoDB

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

//excel data fetch : memoryStorage()-Store uploaded file temporarily in RAM

const storage = multer.memoryStorage();

const upload = multer({
  storage,
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URL)

  .then(() => {
    console.log("MongoDB Connected");
  })

  .catch((err) => {
    console.log(err);
  });

// Test Route
app.get("/", (req, res) => {
  res.send("Server Running");
});

//excel_upload_api
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    // Validation
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const workbook = XLSX.read(req.file.buffer, {
      type: "buffer",
    });

    const sheetName = workbook.SheetNames[0];

    const worksheet = workbook.Sheets[sheetName];

    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(data);

    res.json({
      success: true,
      message: "Excel parsed successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Upload failed",
    });
  }
});
//*** fetch the url */

app.get("/fetch-sheet", async (req, res) => {
  try {
    const url =
      "https://docs.google.com/spreadsheets/d/1qT8KGdfTTqPz_o3NlGVtHA0O93AX-MEVXS47aO04xWQ/export?format=csv&gid=726887933";

    const response = await axios.get(url);

    const results = [];

    const readable = stream.Readable.from(response.data);

    readable
      .pipe(csv())
      .on("data", (data) => {
        results.push(data);
      })

      .on("end", async () => {
        console.log(results);

        res.json({
          success: true,
          data: results,
        });
      });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sheet",
    });
  }
});
// Server
app.listen(process.env.PORT, () => {
  console.log(`Server Running On Port ${process.env.PORT}`);
});
