const path = require("path");

const fs = require("fs");
const pickConfig = (devName, name) => {
	const devPath = path.join(__dirname, "..", devName);
	return process.env.NODE_ENV === 'development' && fs.existsSync(devPath) ? devPath : path.join(__dirname, "..", name);
};
const dirConfig = pickConfig('config.dev.json', 'config.json');
const dirConfigCommands = pickConfig('configCommands.dev.json', 'configCommands.json');

global.GoatBot = {
	config: require(dirConfig),
	configCommands: require(dirConfigCommands)
};
global.utils = require("../utils.js");
global.client = {
	database: {
		creatingThreadData: [],
		creatingUserData: [],
		creatingDashBoardData: []
	}
};
global.db = {
	allThreadData: [],
	allUserData: [],
	globalData: []
};

module.exports = async function () {
	const controller = await require(path.join(__dirname, "..", "database/controller/index.js"))(null); // data is loaded here
	const { threadModel, userModel, dashBoardModel, globalModel, threadsData, usersData, dashBoardData, globalData } = controller;
	return {
		threadModel,
		userModel,
		dashBoardModel,
		globalModel,
		threadsData,
		usersData,
		dashBoardData,
		globalData
	};
};