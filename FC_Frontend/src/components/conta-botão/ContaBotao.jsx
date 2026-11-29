import React from 'react'
import styles from './ContaBotao.module.css'

const Contabotao = ({ onClick }) => {
  return (
    <div>
      <button type="button" className={styles['btn-compartilhar']} onClick={onClick}>
        Adicionar Conta
      </button>
    </div>
  )
}

export default Contabotao
