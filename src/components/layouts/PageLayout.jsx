import Footer from '../Footer'
import Header from '../Header'

function PageLayout({ children, theme, setTheme }) {
  return (
    <div className="page-frame">
      <Header theme={theme} setTheme={setTheme} />
      <main>{children}</main>
      <Footer />
    </div>
  )
}

export default PageLayout
