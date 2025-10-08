import discord
from discord.ext import commands

from dotenv import load_dotenv
load_dotenv()

intents = discord.Intents.default()
intents.message_content = True
# intents.guilds = True
# intents.members = True
intents.messages = True

bot = commands.Bot(command_prefix="!", intents=intents)
# tree = discord.app_commands.CommandTree(bot)
