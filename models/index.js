const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "../ticketboss.db"),
  logging: false,
});

const Event = require("./event")(sequelize, DataTypes);
const Reservation = require("./reservation")(sequelize, DataTypes);
const Partner = require("./partner")(sequelize, DataTypes);
const Idempotency = require("./idempotency")(sequelize, DataTypes);

Event.hasMany(Reservation, { foreignKey: "eventId" });
Reservation.belongsTo(Event, { foreignKey: "eventId" });

module.exports = { sequelize, Event, Reservation, Partner, Idempotency };
