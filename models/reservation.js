module.exports = (sequelize, DataTypes) => {
  const Reservation = sequelize.define(
    "Reservation",
    {
      reservationId: { type: DataTypes.STRING, primaryKey: true },
      partnerId: { type: DataTypes.STRING, allowNull: false },
      seats: { type: DataTypes.INTEGER, allowNull: false },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "confirmed",
      },
      eventId: { type: DataTypes.STRING, allowNull: false },
      expiresAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      timestamps: true,
      tableName: "Reservations",
    }
  );

  return Reservation;
};
