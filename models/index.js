const {Sequelize,DataTypes:D}=require('sequelize');
const sequelize=new Sequelize({dialect:'sqlite',storage:'plant.sqlite',logging:false});
const Player=sequelize.define('Player',{name:{type:D.STRING(16),allowNull:false,unique:true,validate:{notEmpty:true}},avatar:{type:D.INTEGER,defaultValue:0}});
const Shift=sequelize.define('Shift',{availability:D.FLOAT,cost:D.FLOAT,response:D.FLOAT,score:D.FLOAT,steps:D.INTEGER,repaired:D.INTEGER,failures:D.INTEGER,mtbf:D.FLOAT,mttr:D.FLOAT,outcome:D.STRING,reason:D.STRING,recommendation:D.TEXT});
const MaintenanceEvent=sequelize.define('MaintenanceEvent',{type:D.STRING,machine:D.STRING,step:D.INTEGER});
Player.hasMany(Shift,{onDelete:'CASCADE'});Shift.belongsTo(Player);
Shift.hasMany(MaintenanceEvent,{onDelete:'CASCADE'});MaintenanceEvent.belongsTo(Shift);
module.exports={sequelize,Player,Shift,MaintenanceEvent};
