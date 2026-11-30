// Pipeline Jenkins (alternative à GitHub Actions) : tests unitaires + rapport JUnit.
// Prérequis : plugin NodeJS et outil global nommé exactement "node22" (voir TP Jenkins 02).
pipeline {
  agent any

  tools {
    nodejs 'node22'
  }

  stages {
    stage('Recuperer le code') {
      steps {
        checkout scm
      }
    }

    stage('Installer les dependances') {
      steps {
        dir('backend') {
          sh 'npm install'
        }
      }
    }

    stage('Tests unitaires + rapport JUnit') {
      steps {
        dir('backend') {
          sh 'npm run test:unit:junit'
        }
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'backend/resultats/junit.xml'
    }
  }
}
