// Work in progress
const { LoggerUtil } = require('helios-core')

const logger = LoggerUtil.getLogger('DiscordWrapper')

const { Client } = require('discord-rpc-patch')

const Lang = require('./langloader')

let client
let activity
let connected = false
let reconnectTimer = null

const RECONNECT_DELAY = 30000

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
    if(!client || !connected) return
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

function destroyClient(target){
    // Rejects if the transport never connected or is already closed.
    target.destroy().catch(error => {
        logger.debug('Discord RPC client was already closed: ' + error.message)
    })
}

/**
 * Discard a failed or disconnected client and try again later. This allows
 * Discord to be started (or restarted) while the launcher is open.
 */
function handleConnectionLost(lostClient, clientId){
    // Ignore clients which were shut down or already handled.
    if(client !== lostClient) return
    client = null
    connected = false
    destroyClient(lostClient)
    reconnectTimer = setTimeout(() => {
        reconnectTimer = null
        connect(clientId)
    }, RECONNECT_DELAY)
}

function connect(clientId){
    const newClient = new Client({ transport: 'ipc' })
    client = newClient

    newClient.on('ready', () => {
        if(client !== newClient) return
        connected = true
        logger.info('Discord RPC Connected')
        setActivity(activity)
    })

    newClient.on('disconnected', () => handleConnectionLost(newClient, clientId))

    newClient.login({clientId}).catch(error => {
        if(client === newClient) {
            logger.info('Unable to initialize Discord Rich Presence, will retry: ' + error.message)
        }
        handleConnectionLost(newClient, clientId)
    })
}

exports.initRPC = function(genSettings, servSettings, initialDetails = Lang.queryJS('discord.waiting')){
    const clientId = genSettings?.clientId || RPC_CLIENT_ID
    activity = buildActivity(genSettings, servSettings, initialDetails)

    if(client) {
        setActivity(activity)
        return
    }

    logger.info(`Initializing Discord Rich Presence with client id ${clientId}.`)
    clearTimeout(reconnectTimer)
    reconnectTimer = null
    connect(clientId)
}

exports.updateDetails = function(details){
    if(!activity) return
    activity.details = details
    setActivity(activity)
}

exports.shutdownRPC = function(){
    clearTimeout(reconnectTimer)
    reconnectTimer = null
    activity = null
    if(!client) return

    const oldClient = client
    const wasConnected = connected
    client = null
    connected = false
    if(wasConnected) {
        oldClient.clearActivity().catch(error => {
            logger.debug('Unable to clear Discord Rich Presence: ' + error.message)
        })
    }
    destroyClient(oldClient)
}
