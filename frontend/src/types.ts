export interface ModelPrediction {
  model: string
  survived: boolean
  probability: number
  accuracy: number
}

export interface PredictResponse {
  survived: boolean
  probability: number
  votes_survived: number
  total_models: number
  model_predictions: ModelPrediction[]
}

export interface ModelAccuracy {
  name: string
  accuracy: number
}

export interface StatCategory {
  category: string
  rate: number
}

export interface StatsResponse {
  by_sex: StatCategory[]
  by_pclass: StatCategory[]
  by_age: StatCategory[]
  by_title: StatCategory[]
  total_passengers: number
  survival_rate: number
}

export interface PredictForm {
  pclass: number
  sex: string
  age: number
  sibsp: number
  parch: number
  fare: number
  embarked: string
}
