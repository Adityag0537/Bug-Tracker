const express = require("express");
const { testRegister } = require("../controllers/testController");

const router = express.Router();

router.get("/test", testRegister);

module.exports = router;
