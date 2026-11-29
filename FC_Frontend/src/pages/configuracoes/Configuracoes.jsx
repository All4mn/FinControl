import Header from "../../components/componentesPadrao/headerLogged/HeaderLogged.jsx";
import Footer from "../../components/componentesPadrao/footer/Footer.jsx";
import ControlesAcessibilidade from "../../components/acessibilidade/ControlesAcessibilidade.jsx";
import styles from "./Configuracoes.module.css";
import ExcluirConta from "../../components/acessibilidade/ExcluirConta.jsx";

export default function Configuracoes() {
  return (
    <div className={styles.page}>
      <Header usuario={null} logado />
      <main className={styles.main}>
        <div className={styles.content}>
          <h1 className={styles.title}>Configurações</h1>
          <p className={styles.intro}>
            Personalize a experiência do FinControl para facilitar o uso.
          </p>
          <section className={styles.card} aria-labelledby="acessibilidade-title">
            <h2 id="acessibilidade-title" className={styles.sectionTitle}>
              Acessibilidade
            </h2>
            <ControlesAcessibilidade />
          </section>
          <section className={styles.card} aria-labelledby="acessibilidade-title">
            <h2 id="acessibilidade-title" className={styles.sectionTitle}>
              Excluir Conta
            </h2>
            <ExcluirConta/>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
