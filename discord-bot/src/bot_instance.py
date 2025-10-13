from dotenv import load_dotenv
load_dotenv()

import discord
from discord.ext import commands


intents = discord.Intents.default()
intents.message_content = True
intents.guilds = True  # Enable to get guild/server info
intents.members = True  # Enable to get member info and cache users
intents.messages = True
intents.polls = True

bot = commands.Bot(command_prefix="!", intents=intents)
# tree = discord.app_commands.CommandTree(bot)
