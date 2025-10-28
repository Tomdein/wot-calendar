import { useEffect } from "react";
import { useSelector } from "react-redux";

import { API_URL } from "../../utils/const";

export default function TokenSender() {
    const token = useSelector(state => state.token);
    const nick = useSelector(state => state.auth.nick);

    useEffect(() => {

        fetch(`${API_URL}/ws-pair-token-nick`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ token: token, nick: nick || `anon:${token.slice(8)}` })
        });

    }, [nick,]);

    return null;
}