const Bug = require("../models/Bug");

const createBug = async (req, res)=>{

  try{
    const {title, description, priority} = req.body;

    if(!title || !description){
      return res.status(400).json({message: "Title and description required"});
    }

    const bug = await Bug.create({
      title,
      description, 
      priority,
      createdBy: req.user._id,
    });
    res.status(201).json({message: "Bug created Successfully", bug});
  }catch(error)
  {
    console.error(error);
    res.status(500).json({message: "Server Error"});
  }

};

const getBugs = async (req, res)=>{
  try{
    const bugs = await Bug.find({createdBy: req.user._id}).sort({createdAt:-1});

    res.status(200).json({
      message: "Bugs fetched successfully",
      count: bugs.length,
      bugs,
    });
  }catch(error){
    console.error(error);
    res.status(500).json({message: "Server Error"});
  }

}

const updateBugStatus = async (req, res)=>{
  try{
    const id = req.params;
    const {status} = req.body;
    console.log("Status received:", status, typeof status);
    const validStatuses = ["open", "in-progress", "closed"];
    if(!validStatuses.includes(status)){  
      return res.status(400).json({message: "Invalid Status value"});
    }

    const bug = await Bug.findById(id);

    if(!bug){
      return res.status(404).json({message: "Bug Not found"});
    }
    if(bug.createdBy.toString() != req.user._id.toString() && req.user.role !== "admin"){
      return res.status(403).json({message: "Not authorized to update this bug"});
    }

    bug.status = status;
    await bug.save();
    res.status(200).json({
      message: "Bug status updated successfully",
      bug,
    });
  }catch(error){
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}


const deleteBug = async (req, res)=>{
  
  try{
    const id = req.params.id;
    const bug = Bug.findById(id);

    if(!bug){
      return res.status(404).json({message : "The bug in not found"});
    }
    console.log(bug.createdBy);
    console.log(req.user._id);
    if(bug.createdBy.toString() != req.user._id.toString() && req.user.role !== "admin"){
      return res.status(403).json({ message: "Not authorized to delete this bug" });
    }

    await bug.deleteOne();

    res.status(200).json({message: "Bug deleted successfully"});

  }catch(error){
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}
module.exports = {createBug, getBugs, updateBugStatus, deleteBug};