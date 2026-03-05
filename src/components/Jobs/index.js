import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'
import {BsStarFill, BsBriefcaseFill} from 'react-icons/bs'
import {MdLocationOn} from 'react-icons/md'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class Jobs extends Component {
  state = {
    profileStatus: apiStatusConstants.initial,
    jobsStatus: apiStatusConstants.initial,
    profileData: {},
    jobs: [],
    employmentTypes: [],
    minimumPackage: '',
    searchInput: '',
  }

  componentDidMount() {
    this.getProfileData()
    this.getJobs()
  }

  getProfileData = async () => {
    this.setState({profileStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch('https://apis.ccbp.in/profile', options)
    const data = await response.json()

    if (response.ok) {
      const updatedProfile = {
        name: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }

      this.setState({
        profileData: updatedProfile,
        profileStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({profileStatus: apiStatusConstants.failure})
    }
  }

  renderProfile = () => {
    const {profileStatus, profileData} = this.state

    switch (profileStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()
      case apiStatusConstants.success:
        return (
          <div className="profile-card">
            <img
              src={profileData.profileImageUrl}
              alt="profile"
              className="profile-img"
            />
            <h1>{profileData.name}</h1>
            <p>{profileData.shortBio}</p>
          </div>
        )
      case apiStatusConstants.failure:
        return (
          <button type="button" onClick={this.getProfileData}>
            Retry
          </button>
        )
      default:
        return null
    }
  }

  getJobs = async () => {
    this.setState({jobsStatus: apiStatusConstants.inProgress})

    const {employmentTypes, minimumPackage, searchInput} = this.state
    const jwtToken = Cookies.get('jwt_token')

    const employmentString = employmentTypes.join(',')

    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentString}&minimum_package=${minimumPackage}&search=${searchInput}`

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(url, options)
    const data = await response.json()

    if (response.ok) {
      const updatedJobs = data.jobs.map(eachJob => ({
        id: eachJob.id,
        title: eachJob.title,
        rating: eachJob.rating,
        companyLogoUrl: eachJob.company_logo_url,
        location: eachJob.location,
        employmentType: eachJob.employment_type,
        packagePerAnnum: eachJob.package_per_annum,
        jobDescription: eachJob.job_description,
      }))

      this.setState({
        jobs: updatedJobs,
        jobsStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({jobsStatus: apiStatusConstants.failure})
    }
  }

  onChangeEmploymentType = event => {
    const {employmentTypes} = this.state
    const value = event.target.value

    if (employmentTypes.includes(value)) {
      const updated = employmentTypes.filter(each => each !== value)
      this.setState({employmentTypes: updated}, this.getJobs)
    } else {
      this.setState(
        {employmentTypes: [...employmentTypes, value]},
        this.getJobs,
      )
    }
  }

  onChangeSalary = event => {
    this.setState({minimumPackage: event.target.value}, this.getJobs)
  }

  onChangeSearch = event => {
    this.setState({searchInput: event.target.value})
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderJobsList = () => {
    const {jobs} = this.state

    if (jobs.length === 0) {
      return (
        <div className="no-jobs">
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
          />
          <h1>No Jobs Found</h1>
        </div>
      )
    }

    return (
     <ul className="jobs-list">
  {jobs.map(job => (
    <li key={job.id}>
      <Link to={`/jobs/${job.id}`} className="job-link">
        <div className="job-card">
          
          <div className="job-header">
            <img
              src={job.companyLogoUrl}
              alt="company logo"
              className="company-logo"
            />

            <div className="title-rating-container">
              <h1 className="job-title">{job.title}</h1>

              <div className="rating-container">
                <BsStarFill className="star-icon" />
                <p>{job.rating}</p>
              </div>
            </div>
          </div>

          <div className="job-info-row">
            <div className="left-info">
              <div className="info-item">
                <MdLocationOn className="icon" />
                <p>{job.location}</p>
              </div>

              <div className="info-item">
                <BsBriefcaseFill className="icon" />
                <p>{job.employmentType}</p>
              </div>
            </div>

            <p>{job.packagePerAnnum}</p>
          </div>

          <hr className="separator" />

          <h2>Description</h2>
          <p>{job.jobDescription}</p>

        </div>
      </Link>
    </li>
  ))}
</ul>
    )
  }

  renderJobsSection = () => {
    const {jobsStatus} = this.state

    switch (jobsStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()
      case apiStatusConstants.success:
        return this.renderJobsList()
      case apiStatusConstants.failure:
        return (
          <div>
            <img
              src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
              alt="failure view"
            />
            <button type="button" onClick={this.getJobs}>
              Retry
            </button>
          </div>
        )
      default:
        return null
    }
  }

  render() {
    const {employmentTypesList, salaryRangesList} = this.props
    const {searchInput} = this.state

    return (
      <>
        <Header />

        <div className="jobs-main-container">
          <div className="jobs-content">
            <div className="filters-section">
              {this.renderProfile()}

              <h1>Type of Employment</h1>
              {employmentTypesList.map(type => (
                <div key={type.employmentTypeId}>
                  <input
                    type="checkbox"
                    value={type.employmentTypeId}
                    onChange={this.onChangeEmploymentType}
                  />
                  <label>{type.label}</label>
                </div>
              ))}

              <h1>Salary Range</h1>
              {salaryRangesList.map(range => (
                <div key={range.salaryRangeId}>
                  <input
                    type="radio"
                    name="salary"
                    value={range.salaryRangeId}
                    onChange={this.onChangeSalary}
                  />
                  <label>{range.label}</label>
                </div>
              ))}
            </div>

            <div className="jobs-section">
              <div className="search-container">
                <input
                  type="search"
                  value={searchInput}
                  placeholder="Search"
                  onChange={this.onChangeSearch}
                  className="search-container-input"
                />
                <button
                  type="button"
                  data-testid="searchButton"
                  onClick={this.getJobs}
                  className="search-container-button"
                >
                  <BsSearch />
                </button>
              </div>

              {this.renderJobsSection()}
            </div>
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
