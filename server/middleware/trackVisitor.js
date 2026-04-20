const Track = require("../models/Track");

const trackVisitor = async (req, res, next) => {
  try {
    const ip = req.ip;
    const path = req.path;
    if (req.path.startsWith("/api/admin")) {
      return next();
    }
    const alreadyVisited = await Track.findOne({ ip: ip, path: path });
    if (alreadyVisited) {
      return next();
    }

    const visitData = new Track({
      path: path,
      ip: ip,
      userAgent: req.get("user-agent"),
      visitedAt: Date.now(),
    })
    await visitData.save()
  } catch (err) {
    console.log(err);

  }
  return next();
}

module.exports = trackVisitor;