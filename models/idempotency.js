module.exports = (sequelize, DataTypes) => {
  const Idempotency = sequelize.define(
    "Idempotency",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      key: { type: DataTypes.STRING, allowNull: false, unique: true },
      responseData: { type: DataTypes.TEXT, allowNull: false },
      createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
      timestamps: false,
      tableName: "Idempotencies",
    }
  );

  return Idempotency;
};
