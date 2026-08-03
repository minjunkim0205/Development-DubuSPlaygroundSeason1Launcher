const { DistributionAPI } = require('helios-core/common')

const ConfigManager = require('./configmanager')

// Distribution index for Dubu's Playground Server.
exports.REMOTE_DISTRO_URL = 'http://minjunkim0205.iptime.org:9090/distribution.json'

const api = new DistributionAPI(
    ConfigManager.getLauncherDirectory(),
    null, // Injected forcefully by the preloader.
    null, // Injected forcefully by the preloader.
    exports.REMOTE_DISTRO_URL,
    false
)

exports.DistroAPI = api
