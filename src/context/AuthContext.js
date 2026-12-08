import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { obtenerPerfil } from '../api/authApi';
const AuthContext = createContext(null)

export default function AuthProvider({children}) {
    const [token, setToken] = useState('')
    const [usuario, setUsuario] = useState(null)
    const [cargandoSesion, setCargandoSesion]=useState(true)
    const [cargandoPerfil, setCargandoPerfil]=useState(false)

    const cargarPerfil = async (tokenGuardado)=>{
        setCargandoPerfil(true)
        try {
            const perfil = await obtenerPerfil(tokenGuardado)
            setUsuario(perfil)
        } catch {
            setUsuario(null)
        } finally {
            setCargandoPerfil(false)
        }
    }

    const inisiarSesion = async (token, cuenta = null)=>{
        setToken(token)
        if (cuenta) {
            setUsuario(cuenta)
        }
        await AsyncStorage.setItem('@token', token)
        await cargarPerfil(token)
    }
    const cerrarSesion = async ()=>{
        setToken(null)
        setUsuario(null)
        await AsyncStorage.removeItem('@token')
    }
    useEffect(()=>{
        (async ()=>{
            try {
                const guardado = await AsyncStorage.getItem('@token')
                if(guardado){
                    setToken(guardado)
                    await cargarPerfil(guardado)
                }
            } catch (error) {
                alert(error)
            }finally{
                setCargandoSesion(false)
            }
        })()
    }, [])
    return(
        <AuthContext.Provider value={{token, usuario, inisiarSesion, cerrarSesion, cargandoSesion, cargandoPerfil}}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth(){
    return useContext(AuthContext)
}