const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");
const Trajectory = require("./models/Trajectory");
const UserSession = require("./models/userSession");
const path = require("path");
const cors = require("cors");
const { distanceBetweenTwoLatLng } = require("./utils/distance");
const userSession = require("./models/userSession");
const multer = require("multer");
const sharp = require("sharp");
const Image = require("./models/Image");
// const activeUsers = {};
dotenv.config();

// git pull check
const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use(cors());

const finalDistance = (points) => {
  let totalDistance = 0;
  if (points.length > 1) {
    for (let i = 0; i < points.length - 1; i++) {
      const point1 = L.latLng(points[i].lat, points[i].lng);
      const point2 = L.latLng(points[i + 1].lat, points[i + 1].lng);

      totalDistance += point1.distanceTo(point2); // Distance between two points in meters
    }
    return totalDistance;
  }
};
// app.use(cookieParser());
// const URL = "https://mqq4krkq-3001.inc1.devtunnels.ms";
const URL = "/";
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all origins (change this for security)
    methods: ["GET", "POST"],
  },
});
// io.use(cors());

//dev URL
// const MONGO_DEV_URL = "mongodb://127.0.0.1:27017/ibfpl";
const MONGO_PROD_URL =
  "mongodb://admin:ibfpl-tracker@128.199.24.209:27017/?authSource=admin";

mongoose
  .connect(
    MONGO_PROD_URL, // Use MONGO_PROD_URL for production
  )
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.get("/hello", (req, res) => {
  res.json({ message: "Hello" });
});
app.use(express.static(path.join(__dirname, "build")));

const userIdToNameMap = {
  "67ed1fa969d219b2b47e12d5": "amit",
  "67ed24eb83228cb5e0d1603d": "kishore",
  "6877843a1cdb86e56014c51e": "smt",

  // add more as needed
};

// Auth routes
app.post("/api/register", async (req, res) => {
  const { userName, password } = req.body;

  try {
    // Check if user exists
    const existingUser = await User.findOne({
      user: userName.trim().toLowerCase(),
    });
    if (existingUser) {
      return res.json({ message: "User already exists" });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save User
    const newUser = new User({
      user: userName.trim().toLowerCase(),
      password: hashedPassword,
    });
    await newUser.save();

    return res.status(200).json({ message: "user saved successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

//check whether ongoing session
async function logUserLogin(user) {
  // Check if the user already has an active session
  const existingSession = await UserSession.findOne({
    user,
  });

  if (existingSession) {
    return false; // Prevent duplicate login
  }

  // Create a new session
  else {
    const session = new UserSession({ user });
    await session.save();
    return session;
  }
}

app.post("/api/login", async (req, res) => {
  console.log("logion request", req.body.userName, req.body.password);
  console.log("connected users", connectedUsers);
  const { userName, password } = req.body;

  const platform = req.get("X-Platform");
  // console.log("userAgent", platform);

  try {
    const user = await User.findOne({ user: userName.trim().toLowerCase() });
    if (!user) return res.status(400).json({ message: "User does not exits" });

    // Compare Passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    // console.log("isMatch", isMatch);

    if (platform === "mobile" && user.isAdmin) {
      return res.status(400).json({ message: "Use a browser" });
    }
    if (platform === "mobile" && !user.isAdmin) {
      const session = logUserLogin(userName.trim().toLowerCase());

      if (!session) {
        throw new Error("already logged in");
      }

      const token = jwt.sign({ userId: user._id }, "secret");

      return res.status(200).json({
        user: { user: user.user, isAdmin: user.isAdmin, _id: user._id },
        token,
      });
    }

    if (platform === "web" && !user.isAdmin) {
      return res
        .status(400)
        .json({ message: "You are not authorized to access this" });
    }

    const token = jwt.sign({ userId: user._id }, "secret");
    await Trajectory.deleteMany({ distance: 0 });

    return res.status(200).json({
      user: { user: user.user, isAdmin: user.isAdmin, _id: user._id },
      token,
    });
  } catch (error) {
    // console.log("error ", error.message);
    return res.status(400).json({ message: error.message });
  }
});

//logout from session
async function logUserLogout(user) {
  const session = await UserSession.findOneAndDelete({ user: user });

  if (!session) {
    console.log("no user session found");
    return false;
  }
  return session;
}
app.post("/api/logout", async (req, res) => {
  console.log("logout");
  try {
    const logoutResponse = await logUserLogout(req.body.user);
    if (!logoutResponse) {
      return res
        .status(404)
        .send({ message: "User not found or not logged in" });
    }
    return res.send({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).send({ message: "Error logging out" });
  }
});
//date history get data
// app.get("/api/data", async (req, res) => {
//   console.log("startDate");
//   const { startDate, endDate } = req.query;
//   try {
//     // Convert the start and end dates from strings to Date objects
//     const start = new Date(startDate);
//     const end = new Date(endDate);
//     end.setUTCHours(23, 59, 59, 999);
//     // Query MongoDB for data within the date range
//     const data = await Trajectory.find({
//       createdAt: { $gte: start, $lte: end },
//     });
//     // console.log(data);

//     if (data.length > 0) {
//       return res.status(200).json(data);
//     } else {
//       return res
//         .status(404)
//         .json({ message: "No data found within the specified date range" });
//     }
//   } catch (error) {
//     return res.status(500).json({ message: "Error fetching data", error });
//   }
// });

app.get("/api/data", async (req, res) => {
  const { startDate, endDate, source } = req.query;
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setUTCHours(23, 59, 59, 999);

    let query = { createdAt: { $gte: start, $lte: end } };

    if (source === "smt") {
      query.userName = "smt";
    } else if (source === "ibfpl") {
      query.userName = { $ne: "smt" };
    }

    const data = await Trajectory.find(query);

    if (data.length > 0) {
      return res.status(200).json(data);
    } else {
      return res.status(404).json({ message: "No data found" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Error fetching data", error });
  }
});

//Photo Data

app.get("/api/photodata", async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    // Convert the start and end dates from strings to Date objects
    const start = new Date(startDate);
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setUTCHours(23, 59, 59, 999);
    // Query MongoDB for data within the date range
    const data = await Image.aggregate([
      {
        $match: {
          uploadDate: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$uploadDate" },
            },
            user: "$user",
          },
          totalImages: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1, "_id.user": 1 } },
    ]);
    // console.log("data", data);

    if (data.length > 0) {
      return res.status(200).json(data);
    } else {
      return res
        .status(404)
        .json({ message: "No data found within the specified date range" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Error fetching data", error });
  }
});

//get photo by a user for a single date

app.get("/api/photos", async (req, res) => {
  const limit = parseInt(req.query.limit) || 5;
  const skip = parseInt(req.query.skip) || 0;
  const { date, user } = req.query;
  // console.log(req.query);

  if (!user || !date) {
    return res.status(400).json({ message: "User and date are required" });
  }
  const startDate = new Date(date);
  startDate.setUTCHours(0, 0, 0, 0);
  const endDate = new Date(date);
  endDate.setUTCHours(23, 59, 59, 999); //TO SWITCH TO THE END OF THE DAY
  // console.log("startDate", startDate);
  // console.log("endDate", endDate);

  try {
    // const image = await Image.find({ user }).limit(5);
    // console.log(
    //   "uploadDates in DB:",
    //   image.map((p) => p.uploadDate)
    // );
    // console.log("image", image);

    const photos = await Image.find({
      user,
      uploadDate: { $gte: startDate, $lte: endDate },
    })

      .skip(skip)
      .limit(limit);

    // console.log("photos", photos);
    const result = photos.map((img) => ({
      _id: img._id,

      imageBase64: img.imageData.toString("base64"),
      location: img.location,
      user: img.user,
      uploadDate: img.uploadDate,
    }));
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});
// Multer setup to handle file uploads
const storage = multer.memoryStorage(); // Store the file in memory (Buffer)
const upload = multer({ storage: storage });

app.post("/api/upload", upload.single("file"), async (req, res) => {
  console.log("file upload");
  try {
    const { lat, lng, userName } = req.body; // Getting latitude, longitude, userId, and trajectoryId from the request body

    // ✅ Compress and resize image using sharp
    const compressedImageBuffer = await sharp(req.file.buffer)
      .resize({ width: 800 }) // Resize width (auto height to maintain aspect ratio)
      .jpeg({ quality: 70 }) // Convert to JPEG and reduce quality to 70%
      .toBuffer();
    // Create a new Image document with location data and user/trajectory info
    const newImage = new Image({
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      imageData: compressedImageBuffer, // The image data is the Buffer (binary data)
      location: {
        lat: parseFloat(lat), // Latitude
        lng: parseFloat(lng), // Longitude
      },
      user: userName, // Attach the userId to the image
    });

    // Save the image to MongoDB
    const savedImage = await newImage.save();
    return res.status(200).json({ message: "File uploaded successfully" });
  } catch (err) {
    console.error("Error uploading file:", err);
    return res.status(500).json({ message: "Error uploading file" });
  }
});

app.get("*", (req, res) => {
  return res.sendFile(path.join(__dirname, "build", "index.html"));
});

// Store connected users
const connectedUsers = {};

// Socket.IO middleware for authentication

io.use((socket, next) => {
  console.log("handshake");
  const token = socket.handshake.auth.token;
  const isAdmin = socket.handshake.auth.isAdmin;
  // console.log(token, isAdmin);
  if (!token) {
    return next(new Error("Authentication error"));
  } else if (socket.userId in connectedUsers) {
    return next(new Error("user already connected"));
  }
  try {
    const decoded = jwt.verify(token, "secret");
    socket.userId = decoded.userId;
    socket.isAdmin = isAdmin;
    // console.log("socket", socket);
    next();
  } catch (err) {
    return next(new Error("Authentication error"));
  }
});

io.on("connection", async (socket) => {
  console.log("User connected:", socket.id);

  if (!socket.isAdmin) {
    connectedUsers[socket.userId] = null;
    let lastPosition = null;
    try {
      const userName = userIdToNameMap[socket.userId] || "unknown";

      console.log("trajectory saved", userName);
      const trajectory = new Trajectory({ userId: socket.userId, userName });
      await trajectory.save();
    } catch (error) {
      console.log("error", error.message);
    }
    socket.on("updateLocation", async (location) => {
      console.log("User updated:", location);

      connectedUsers[socket.userId] = location;
      let distance = 0;
      //calculate the distance between last point and current point
      if (lastPosition) {
        distance = distanceBetweenTwoLatLng(lastPosition, location);
        console.log("distance", distance);
      }
      lastPosition = location;
      // Save to trajectory

      try {
        const latestDoc = await Trajectory.findOne({ userId: socket.userId })
          .sort({ createdAt: -1 }) // Sort by latest
          .limit(1); // Ensure we get only the latest document

        // Step 3: Update the latest document
        const updatedDoc = await Trajectory.findByIdAndUpdate(
          latestDoc._id, // Update using the found latest document ID
          {
            $push: {
              points: {
                lat: location.lat,
                lng: location.lng,
                timestamp: new Date(),
              },
            },
            $inc: { distance: distance }, // Increment distance
          },
          { new: true }, // Return the updated document
        );
        // console.log("updated document:", updatedDoc);
      } catch (error) {
        console.log("Error: " + error);
      }

      // Broadcast to all clients except sender
      socket.broadcast.emit("userLocations", connectedUsers);
    });
  }

  socket.on("disconnect", () => {
    console.log("disconnect");
    if (connectedUsers[socket.userId]) {
      delete connectedUsers[socket.userId];

      io.emit("userLocations", connectedUsers);
      console.log("User disconnected:", socket.userId);
    }
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
