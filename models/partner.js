module.exports = (sequelize, DataTypes) => {
  const Partner = sequelize.define(
    "Partner",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      apiKey: { type: DataTypes.STRING, allowNull: false, unique: true },
      rateLimitPerMinute: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 600,
      },
    },
    {
      timestamps: false,
      tableName: "Partners",
    }
  );

  return Partner;
};
