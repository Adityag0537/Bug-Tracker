const mongoose = require("mongoose");

// define schema HERE
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});

// define model HERE
const User = mongoose.model("UserTest", userSchema);

const testRegister = async (req, res) => {
  try {
    const user = await User.create({
      name: "Test",
      email: "test@test.com",
      password: "123456",
    });

    res.json({
      message: "WORKED",
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { testRegister };
