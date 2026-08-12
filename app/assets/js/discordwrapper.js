// Work in progress
const { LoggerUtil } = require('helios-core')

const logger = LoggerUtil.getLogger('DiscordWrapper')

const { Client } = require('discord-rpc-patch')

const Lang = require('./langloader')

let client
let activity
let connected = false

const RPC_TEXT = {
    launcher: 'Dubu Launcher',
    server: 'Dubu\'s Playground Server'
}
const RPC_CLIENT_ID = '1533684003297558528'
const RPC_IMAGE_KEY = 'dubu_server_icon'
const RPC_SMALL_IMAGE_KEY = 'mc_icon'
const MAX_RPC_BUTTONS = 2
const RPC_BUTTONS = [
    {
        label: 'Join Discord',
        url: 'https://discord.gg/W3tXusaP7Z'
    }
]

function buildButtons(genSettings = {}, servSettings = {}){
    const buttons = servSettings.buttons || genSettings.buttons || RPC_BUTTONS
    if(!Array.isArray(buttons)) {
        return undefined
    }

    return buttons
        .filter(button => typeof button?.label === 'string' && typeof button?.url === 'string')
        .slice(0, MAX_RPC_BUTTONS)
        .map(button => ({
            label: button.label,
            url: button.url
        }))
}

function setActivity(activityToSet){
    return client.setActivity(activityToSet).catch(error => {
        logger.info('Unable to update Discord Rich Presence: ' + error.message, error)
    })
}

function buildActivity(genSettings = {}, servSettings = {}, details){
    const shortId = servSettings.shortId || RPC_TEXT.server
    const largeImageKey = servSettings.largeImageKey || RPC_IMAGE_KEY
    const largeImageText = servSettings.largeImageText || RPC_TEXT.server
    const smallImageKey = genSettings.smallImageKey || RPC_SMALL_IMAGE_KEY
    const smallImageText = genSettings.smallImageText || RPC_TEXT.launcher
    const buttons = buildButtons(genSettings, servSettings)

    return {
        details,
        state: Lang.queryJS('discord.state', {shortId}),
        largeImageKey,
        largeImageText,
        smallImageKey,
        smallImageText,
        buttons,
        startTimestamp: new Date().getTime(),
        instance: false
    }
}

exports.initRPC = function(genSettings, servSettings, initialDetails = Lang.queryJS('discord.waiting')){
    const clientId = genSettings?.clientId || RPC_CLIENT_ID
    activity = buildActivity(genSettings, servSettings, initialDetails)
    logger.info(`Initializing Discord Rich Presence with client id ${clientId}.`)

    if(client) {
        if(connected) {
            setActivity(activity)
        }
        return
    }

    client = new Client({ transport: 'ipc' })

    client.on('ready', () => {
        connected = true
        logger.info('Discord RPC Connected')
        setActivity(activity)
    })
    
    client.login({clientId}).catch(error => {
        if(error.message.includes('ENOENT')) {
            logger.info('Unable to initialize Discord Rich Presence, no client detected.')
        } else {
            logger.info('Unable to initialize Discord Rich Presence: ' + error.message, error)
        }
    })
}

exports.updateDetails = function(details){
    if(!client || !activity) return
    activity.details = details
    setActivity(activity)
}

exports.shutdownRPC = function(){
    if(!client) return
    client.clearActivity()
    client.destroy()
    client = null
    activity = null
    connected = false
}
