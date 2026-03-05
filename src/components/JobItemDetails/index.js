import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsStarFill, BsBriefcaseFill, BsBoxArrowUpRight} from 'react-icons/bs'
import {MdLocationOn} from 'react-icons/md'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const {match} = this.props
    const {id} = match.params
    const jwtToken = Cookies.get('jwt_token')

    const url = `https://apis.ccbp.in/jobs/${id}`

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(url, options)
    const data = await response.json()

    if (response.ok) {
      const updatedJobDetails = {
        id: data.job_details.id,
        title: data.job_details.title,
        rating: data.job_details.rating,
        location: data.job_details.location,
        employmentType: data.job_details.employment_type,
        packagePerAnnum: data.job_details.package_per_annum,
        description: data.job_details.job_description,
        companyLogoUrl: data.job_details.company_logo_url,
        companyWebsiteUrl: data.job_details.company_website_url,
        skills: data.job_details.skills,
        lifeAtCompany: data.job_details.life_at_company,
      }

      const updatedSimilarJobs = data.similar_jobs.map(job => ({
        id: job.id,
        title: job.title,
        rating: job.rating,
        location: job.location,
        employmentType: job.employment_type,
        description: job.job_description,
        companyLogoUrl: job.company_logo_url,
      }))

      this.setState({
        jobDetails: updatedJobDetails,
        similarJobs: updatedSimilarJobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <button type="button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  renderJobDetails = () => {
    const {jobDetails, similarJobs} = this.state

    return (
      <div className="job-details-container">
        <div className="job-card">
          <div className="job-header">
            <img
              src={jobDetails.companyLogoUrl}
              alt="job details company logo"
              className="company-logo"
            />
            <div>
              <h1>{jobDetails.title}</h1>
              <div className="rating-container">
                <BsStarFill className="star-icon" />
                <p>{jobDetails.rating}</p>
              </div>
            </div>
          </div>

          <div className="job-info-row">
            <div className="left-info">
              <div className="info-item">
                <MdLocationOn className="icon" />
                <p>{jobDetails.location}</p>
              </div>

              <div className="info-item">
                <BsBriefcaseFill className="icon" />
                <p>{jobDetails.employmentType}</p>
              </div>
            </div>

            <p>{jobDetails.packagePerAnnum}</p>
          </div>

          <hr />

          <div className="description-header">
            <h1>Description</h1>
            <a
              href={jobDetails.companyWebsiteUrl}
              target="_blank"
              rel="noreferrer"
            >
              Visit <BsBoxArrowUpRight />
            </a>
          </div>

          <p>{jobDetails.description}</p>

          <h2>Skills</h2>
          <ul className="skills-lists">
            {jobDetails.skills?.map(skill => (
              <li className="each-skill-list" key={skill.name}>
                <img
                  src={skill.image_url}
                  alt={skill.name}
                  className="each-skill-list-img"
                />
                <p>{skill.name}</p>
              </li>
            ))}
          </ul>

          <h2>Life at Company</h2>
          <div className="life-at-company">
            <p>{jobDetails.lifeAtCompany?.description}</p>
            <img
              src={jobDetails.lifeAtCompany?.image_url}
              alt="life at company"
            />
          </div>
        </div>

        <h2>Similar Jobs</h2>
        <ul className="similar-jobs-list">
          {similarJobs.map(job => (
            <li key={job.id} className="job-card">
              <img
                src={job.companyLogoUrl}
                alt="similar job company logo"
                className="company-logo"
              />
              <h3>{job.title}</h3>
              <p>{job.description}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  render() {
    const {apiStatus} = this.state

    return (
      <>
        <Header />
        <div className="jobs-main-container">
          {apiStatus === apiStatusConstants.inProgress && this.renderLoader()}
          {apiStatus === apiStatusConstants.failure && this.renderFailureView()}
          {apiStatus === apiStatusConstants.success && this.renderJobDetails()}
        </div>
      </>
    )
  }
}

export default JobItemDetails
