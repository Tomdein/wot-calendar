import uuid
import threading

class TokenStore:
    def __init__(self):
        self._tokens = {}
        self._lock = threading.Lock()

    def generate_token(self, user_id=None):
        token = uuid.uuid4().hex
        with self._lock:
            self._tokens[token] = user_id
        return token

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
