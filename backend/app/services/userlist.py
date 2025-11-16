from sqlalchemy import select

from database.database import SessionLocal
from database.models import User as UserModel
from database.schemas.backend import User as UserSchema


class UserList:
    def __init__(self):
        self._users: list[UserSchema] = []

    async def async_init(self):
        """Asynchronous initializer to load users from the database."""
        await self.__reload()
        self._initialized = True

    def _needs_async_init(func):
        def wrapper(self, *args, **kwargs):
            if not hasattr(self, '_initialized'):
                raise RuntimeError("UserList not initialized. Call 'await user_list.async_init()' before using.")
            return func(self, *args, **kwargs)

        return wrapper


    def _aneeds_async_init(func):
        async def wrapper(self, *args, **kwargs):
            if not hasattr(self, '_initialized'):
                raise RuntimeError("UserList not initialized. Call 'await user_list.async_init()' before using.")
            return await func(self, *args, **kwargs)

        return wrapper

    @property
    @_needs_async_init
    def users(self) -> list[UserSchema]:
        return list(self._users)

    @_needs_async_init
    def get_user(self, **kwargs) -> UserSchema | None:
        nick = kwargs.get("nick")
        id = kwargs.get("id")

        if id is not None:
            for user in self._users:
                if user.id == id:
                    return UserSchema.model_validate(user)
            return None

        if nick is not None:
            for user in self._users:
                if user.nick == nick:
                    return UserSchema.model_validate(user)
            return None

        return None

    @_aneeds_async_init
    async def set_user(self, user: UserSchema):
        async with SessionLocal() as db:
            user_in_db = (await db.scalars(select(UserModel).filter(UserModel.id == user.id))).first()

            # Create new in db & in-memory
            if user_in_db is None:
                db.add(user)
                await db.commit()

                self._users.append(UserSchema.model_validate(user))
                return

            # Update db & in-memory
            else:
                user_in_db.nick = user.nick
                user_in_db.admin = user.admin
                user_in_db.superadmin = user.superadmin
                await db.commit()

                user = self.get_user(id=user.id)
                user.nick = user.nick
                user.admin = user.admin
                user.superadmin = user.superadmin
                return

            return

    @_aneeds_async_init
    async def del_user(self, **kwargs):
        nick = kwargs.get("nick")
        id = kwargs.get("id")

        async with SessionLocal() as db:
            user_in_db = None

            if id is not None:
                user_in_db = (await db.scalars(select(UserModel).filter(UserModel.id == id))).first()
            elif nick is not None:
                user_in_db = (await db.scalars(select(UserModel).filter(UserModel.nick == nick))).first()

            if user_in_db:
                await db.delete(user_in_db)
                await db.commit()

                # Remove from in-memory list
                self._users = [u for u in self._users if u.id != user_in_db.id]

    async def __reload(self):
        async with SessionLocal() as db:
            db_users = (await db.scalars(select(UserModel))).all()
            self._users = [UserSchema.model_validate(u) for u in db_users]

    @property
    @_needs_async_init
    def admins(self) -> set[str]:
        return set([u.nick for u in self._users if u.is_admin])

    @_needs_async_init
    def is_admin(self, **kwargs) -> bool:
        user = self.get_user(**kwargs)

        if user is not None:
            return user.admin

        return False

    @_aneeds_async_init
    async def set_admin(self, is_admin: bool, **kwargs) -> bool:
        user = self.get_user(**kwargs)

        user.admin = is_admin
        self.set_user(user)

    @property
    @_needs_async_init
    def superadmins(self) -> set[str]:
        return set([u.nick for u in self._users if u.is_superadmin])

    @_needs_async_init
    def is_superadmin(self, **kwargs) -> bool:
        user = self.get_user(**kwargs)

        if user is not None:
            return user.superadmin

        return False

    @_aneeds_async_init
    async def set_superadmin(self, is_superadmin: bool, **kwargs):
        user = self.get_user(**kwargs)

        if user is not None:
            user.superadmin = is_superadmin
            await self.set_user(user)

user_list = UserList()
