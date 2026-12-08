import {useEffect, useState} from "react";

export default function Ranking() {
    const[moradores, setMoradores] = useState([])

    useEffect (() => {
        fetch('http://localhost:3000/moradores/ranking', {
            headers: {Authorization: `Bearer ${localStorage.getItem('token')}`},
        })
            .then(res => res.json())
            .then(setMoradores)
    }, [])

    return (
        <div>
            <h1>Ranking de Moradores</h1>
            <table>
                <thead>
                <tr><th>#</th><th>Nome</th><th>Pontos</th><th>Impacto</th></tr>
                </thead>
                <tbody>
                {moradores.map((m, i) => (
                    <tr key={m.id}>
                        <td>{i + 1}</td>
                        <td>{m.nome}</td>
                        <td>{m.pontos}</td>
                        <td>{m.impacto}</td>
                    </tr>
                ))
                }
                </tbody>
            </table>
        </div>
    )
}