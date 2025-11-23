const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = "sportify-secret-key-2024";

// ✅ UPDATED: Enhanced CORS configuration to allow mobile app connections
app.use(
  cors({
    origin: "*", // Allow all origins for development
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(bodyParser.json());
app.use(express.json());

// Initialize with test users
let users = [];
let userId = 1;

// Create default test users on server start
const initializeTestUsers = async () => {
  const testUsers = [
    {
      username: "testuser1",
      email: "test1@example.com",
      firstName: "Test",
      lastName: "User",
      password: "password123",
    },
    {
      username: "Mashi",
      email: "mashi@gmail.com",
      firstName: "Mashi",
      lastName: "Silva",
      password: "mashispass",
    },
  ];

  for (const testUser of testUsers) {
    const hashedPassword = await bcrypt.hash(testUser.password, 10);
    users.push({
      id: userId++,
      username: testUser.username,
      email: testUser.email,
      firstName: testUser.firstName,
      lastName: testUser.lastName,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    });
  }

  console.log(`✅ ${users.length} test users initialized`);
  console.log("📝 Test credentials:");
  console.log("   - emilys / emilyspass");
  console.log("   - testuser1 / password123\n");
};

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: "24h" }
  );
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Access token required" });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
};

app.get("/", (req, res) => {
  res.json({
    message: "🎾 Sportify API Server",
    version: "1.0.0",
    status: "running",
    totalUsers: users.length,
    endpoints: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      me: "GET /api/auth/me",
      users: "GET /api/users",
    },
  });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, firstName, lastName, password } = req.body;

    console.log("📝 Registration attempt:", {
      username,
      email,
      firstName,
      lastName,
    });

    if (!username || !email || !firstName || !lastName || !password) {
      console.log("❌ Registration failed: Missing fields");
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const existingUser = users.find(
      (u) => u.username === username || u.email === email
    );
    if (existingUser) {
      console.log("❌ Registration failed: User already exists");
      return res.status(400).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: userId++,
      username,
      email,
      firstName,
      lastName,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    const token = generateToken(newUser);
    const { password: _, ...userWithoutPassword } = newUser;

    console.log(
      `✅ New user registered: ${username} (Total users: ${users.length})`
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        ...userWithoutPassword,
        token,
        refreshToken: token,
      },
    });
  } catch (error) {
    console.error("❌ Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log("🔐 Login attempt:", { username, totalUsers: users.length });

    if (!username || !password) {
      console.log("❌ Login failed: Missing credentials");
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // Find user by username or email
    const user = users.find(
      (u) => u.username === username || u.email === username
    );

    if (!user) {
      console.log("❌ Login failed: User not found");
      console.log(
        "Available users:",
        users.map((u) => u.username)
      );
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    console.log("🔍 User found:", user.username);
    console.log("🔐 Comparing passwords...");

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.log("❌ Login failed: Invalid password");
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(user);
    const { password: _, ...userWithoutPassword } = user;

    console.log(`✅ User logged in: ${username}`);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        ...userWithoutPassword,
        token,
        refreshToken: token,
      },
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
});

app.get("/api/auth/me", authenticateToken, (req, res) => {
  const user = users.find((u) => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  const { password, ...userWithoutPassword } = user;

  res.json({
    success: true,
    data: userWithoutPassword,
  });
});

app.get("/api/users", (req, res) => {
  const usersWithoutPasswords = users.map(({ password, ...user }) => user);
  res.json({
    success: true,
    count: users.length,
    data: usersWithoutPasswords,
  });
});

app.post("/api/auth/logout", authenticateToken, (req, res) => {
  console.log("👋 User logged out");
  res.json({
    success: true,
    message: "Logout successful",
  });
});

// Debug endpoint to see all users (remove in production!)
app.get("/api/debug/users", (req, res) => {
  const usersDebug = users.map((u) => ({
    id: u.id,
    username: u.username,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
  }));
  res.json({ users: usersDebug, count: users.length });
});

// ✅ UPDATED: Listen on all network interfaces (0.0.0.0) to allow mobile connections
initializeTestUsers().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n${"=".repeat(50)}`);
    console.log("🎾 Sportify Backend Server Running");
    console.log(`📍 Local:   http://localhost:${PORT}`);
    console.log(`📍 Network: http://192.168.156.40:${PORT}`);
    console.log(`📚 Docs:    http://localhost:${PORT}`);
    console.log(`🔍 Debug:   http://localhost:${PORT}/api/debug/users`);
    console.log(`📱 Mobile:  Use http://192.168.156.40:${PORT} in your app`);
    console.log();
  });
});
