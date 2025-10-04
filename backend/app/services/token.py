import uuid
import threading

class TokenStore:
    def __init__(self):
        self._tokens = {}
        self._lock = threading.Lock()

    def pair_nick_to_token(self, token, nick):
        with self._lock:
            self._tokens[token] = nick

    def remove_token(self, token):
        with self._lock:
            return self._tokens.pop(token, None)

    def get_user_id(self, token):
        with self._lock:
            return self._tokens.get(token)

    def has_token(self, token):
        with self._lock:
            return token in self._tokens

    def get_all_tokens(self):
        with self._lock:
            return dict(self._tokens)

token_store = TokenStore()
