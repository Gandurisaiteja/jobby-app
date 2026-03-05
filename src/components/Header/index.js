import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'

const Header = props => {
  const {history} = props

  const onClickLogout = () => {
    Cookies.remove('jwt_token')
    history.replace('/login')
  }

  return (
    <nav className="nav-bar">
      <Link to="/">
        <img
          src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
          alt="website logo"
          className="navbar-logo-img"
        />
      </Link>
      <ul className="nav-heading">
        <li>
          <Link to="/" className="nav-Header">Home</Link>
        </li>
        <li>
          <Link to="/jobs"  className="nav-Header">Jobs</Link>
        </li>
      </ul>

      <button className="logout-button" type="button" onClick={onClickLogout}>
        Logout
      </button>
    </nav>
  )
}

export default withRouter(Header)
