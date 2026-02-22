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
    const page = Number(req.params.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    let filter = {};
    console.log(req.user.role);
    if(req.user.role !== "admin"){
      filter.createdBy = req.user._id
    }

    if(req.query.status){
      filter.status = req.query.status;
    }

    if(req.query.priority){
      filter.priority = req.query.priority;
    }

    if(req.query.search){
      filter.$or = [
        {title: {$regex: req.query.search, $options: "i"}},
        {description: {$regex: req.query.search, $options: "i"}}
      ];
    }

    const totalBugs = await Bug.countDocuments(filter);

    const bugs = await Bug.find(filter).populate("createdBy", "name email role").populate("comments.user", "name email").populate("assignedTo", "name email role").sort({createdAt: -1}).skip(skip).limit(limit);

    res.status(200).json({
      message: "Bugs fetched successfully",
      page,
      totalPages: Math.ceil(totalBugs/limit),
      totalBugs,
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
    console.log(bug.createdBy);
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


// const deleteBug = async (req, res)=>{
  
//   try{
//     const id = req.params.id;
//     const bug = Bug.findById(id);
//     if(!bug){
//       return res.status(404).json({message : "The bug in not found"});
//     }
//     console.log(req.params);
//     if(bug.createdBy.toString() != req.user._id.toString() && req.user.role !== "admin"){
//       return res.status(403).json({ message: "Not authorized to delete this bug" });
//     }

//     await bug.deleteOne();

//     res.status(200).json({message: "Bug deleted successfully"});

//   }catch(error){
//     console.error(error);
//     res.status(500).json({ message: "Server error" });
//   }
// }
const deleteBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({ message: "Bug not found" });
    }
    console.log(bug.createdBy);
    // 🛡️ Admin can delete anything
    if (req.user.role === "admin") {
      await bug.deleteOne();
      return res.status(200).json({
        message: "Bug deleted successfully (admin)",
      });
    }

    // 🛡️ createdBy must exist for user delete
    if (!bug.createdBy) {
      return res.status(400).json({
        message: "Bug creator missing, cannot delete",
      });
    }

    if (bug.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to delete this bug",
      });
    }

    await bug.deleteOne();

    res.status(200).json({
      message: "Bug deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


const addComment = async (req, res)=>{
  try{
    const {text} = req.body;
    const bug = await Bug.findById(req.params.id);

    if(!bug){
      return res.status(404).json({message: "Bug not found"});
    }

    if(!text){
      return res.status(404).json({message: "Comment text required"});
    }

    bug.comments.push({
      text, user: req.user._id
    });

    await bug.save();
    res.status(200).json({
      message: "Comment added successfully",
      comments: bug.comments,
    });

  }catch(error){
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
}

const assignBug = async(req, res)=>{
  try{
    const {userId} = req.body;

    if(req.user.role !== "admin"){
      return res.status(403).json({message: "Only admin can assign bugs"});
    }

    const bug = await Bug.findById(req.params.id);

    if(!bug){
      return res.status(404).json({message: "Bug not found"});
    }

    bug.assignedTo = userId;
    await bug.save();

    res.status(200).json({message: "Bug assigned successfully", bug});
  }catch(error)
  {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }

}
module.exports = {createBug, getBugs, updateBugStatus, deleteBug, addComment, assignBug};