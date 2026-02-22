const Bug = require("../models/Bug");

const getDashboardStats = async (req, res) => {
  try {
    let filter = {};

    
    if (req.user.role !== "admin") {
      filter = {
        $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }],
      };
    }

    const totalBugs = await Bug.countDocuments(filter);

   
    const statusAgg = await Bug.aggregate([
      { $match: filter },
      {
        $addFields: {
          __statusNorm: {
            $replaceAll: {
              input: {
                $replaceAll: {
                  input: { $toLower: "$status" },
                  find: " ",
                  replacement: "-",
                },
              },
              find: "_",
              replacement: "-",
            },
          },
        },
      },
      { $group: { _id: "$__statusNorm", count: { $sum: 1 } } },
    ]);


    const priorityAgg = await Bug.aggregate([
      { $match: filter },
      {
        $addFields: {
          __priorityNorm: {
            $toLower: "$priority",
          },
        },
      },
      { $group: { _id: "$__priorityNorm", count: { $sum: 1 } } },
    ]);

    
    const from = new Date();
    from.setDate(from.getDate() - 6);
    from.setHours(0, 0, 0, 0);

    const trendAgg = await Bug.aggregate([
      { $match: { ...filter, createdAt: { $gte: from } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    
    const recentBugs = await Bug.find(filter)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    
    const toMap = (arr) =>
      (arr || []).reduce((acc, x) => {
        acc[String(x._id)] = Number(x.count) || 0;
        return acc;
      }, {});

    const statusMap = toMap(statusAgg);
    const priorityMap = toMap(priorityAgg);
    const trendMap = toMap(trendAgg.map((t) => ({ _id: t._id, count: t.count })));

    
    const statusStats = [
      { name: "Open", value: statusMap["open"] || 0 },
      { name: "In Progress", value: statusMap["in-progress"] || 0 },
      { name: "Closed", value: statusMap["closed"] || 0 },
    ];

    
    const priorityStats = [
      { name: "Low", value: priorityMap["low"] || 0 },
      { name: "Medium", value: priorityMap["medium"] || 0 },
      { name: "High", value: priorityMap["high"] || 0 },
    ];

    
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const key = `${yyyy}-${mm}-${dd}`;
      trend.push({ date: key, created: trendMap[key] || 0 });
    }

    

    res.status(200).json({
      totalBugs,
      statusStats,
      priorityStats,
      trend,
      recentBugs,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { getDashboardStats };