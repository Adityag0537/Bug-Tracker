const mongoose = require("mongoose");


const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});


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
