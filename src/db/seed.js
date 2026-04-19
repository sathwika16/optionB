const bcrypt = require("bcryptjs");
const { User } = require("../models");
const { ROLES } = require("../config/constants");

async function seedUsers() {
  const existingUsers = await User.count();
  if (existingUsers > 0) {
    return;
  }

  const users = [
    { username: "alice", password: "alice123", role: ROLES.USER },
    { username: "rachel", password: "review123", role: ROLES.REVIEWER },
    { username: "admin", password: "admin123", role: ROLES.ADMIN },
  ];

  const records = await Promise.all(
    users.map(async (u) => ({
      username: u.username,
      passwordHash: await bcrypt.hash(u.password, 10),
      role: u.role,
    }))
  );

  await User.bulkCreate(records);
}

module.exports = seedUsers;
